(function() {
    // Prevent multiple injections
    if (window.__zohoDownloaderActive) {
        return;
    }
    window.__zohoDownloaderActive = true;

    let isScanning = false;

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === "scan") {
            if (isScanning) {
                sendResponse({ data: [] });
                return true;
            }
            
            isScanning = true;
            
            scrapeAllAttachments().then((result) => {
                isScanning = false;
                sendResponse({ data: result });
            }).catch((error) => {
                isScanning = false;
                sendResponse({ data: [] });
            });
            
            return true;
        }

        if (request.action === "download") {
            downloadFiles(request.files).then(() => {
                sendResponse({ success: true });
            }).catch((error) => {
                sendResponse({ success: false, error: error.message });
            });
            return true;
        }
    });

    async function scrapeAllAttachments() {
        const attachmentMap = new Map();
        let pageNumber = 1;
        const maxPages = 5;

        while (pageNumber <= maxPages) {
            const pageAttachments = scrapePage();
            
            pageAttachments.forEach(att => {
                if (!attachmentMap.has(att.id)) {
                    attachmentMap.set(att.id, att);
                }
            });

            const nextButton = document.querySelector('.lyteSingleFront:not(.lyteDisabled)');
            if (!nextButton) {
                break;
            }

            await clickNextPageAndWait();
            pageNumber++;
        }

        return Array.from(attachmentMap.values());
    }

    function scrapePage() {
        const attachments = [];
        const spans = document.querySelectorAll('span[id^="attach_"]');
        
        spans.forEach(span => {
            const id = span.id;
            let url = span.getAttribute('data-lytecbox-dlink');
            
            let name = 'unknown';
            const nameDiv = span.querySelector('.cux-atch-name');
            if (nameDiv && nameDiv.innerText.trim()) {
                name = nameDiv.innerText.trim();
            } else {
                const urlMatch = url && url.match(/fileName=([^&]+)/);
                if (urlMatch) {
                    name = decodeURIComponent(urlMatch[1]);
                } else {
                    const titleAttr = span.getAttribute('title') || span.querySelector('[title]')?.getAttribute('title');
                    if (titleAttr) {
                        name = titleAttr;
                    } else {
                        const textContent = span.textContent.trim();
                        if (textContent && textContent.length < 200) {
                            name = textContent;
                        }
                    }
                }
            }
            
            if (!url) return;

            if (url.startsWith('/')) {
                url = window.location.origin + url;
            }

            let type = 'file';
            if (url.includes('workdrive.zoho.com')) {
                type = 'external_link';
            }

            if (url.includes('downLoadMode=writer') || url.includes('downLoadMode=sheet')) {
                url = url.replace(/downLoadMode=(writer|sheet)/, 'downLoadMode=file');
            }

            attachments.push({ id, name, url, type });
        });

        return attachments;
    }

    function clickNextPageAndWait() {
        return new Promise((resolve) => {
            const nextButton = document.querySelector('.lyteSingleFront:not(.lyteDisabled)');
            if (nextButton) {
                nextButton.click();
                setTimeout(resolve, 2500);
            } else {
                resolve();
            }
        });
    }

    async function downloadFiles(files) {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            try {
                const link = document.createElement('a');
                link.href = file.url;
                link.download = file.name;
                link.target = '_blank';
                link.style.display = 'none';
                document.body.appendChild(link);
                
                link.click();
                
                setTimeout(() => {
                    document.body.removeChild(link);
                }, 500);
                
                await new Promise(resolve => setTimeout(resolve, 1000));
                
            } catch (error) {
                // Silent fail
            }
        }
    }
})();
