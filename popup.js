let allAttachments = [];

function getSelectedAttachments() {
    const selected = [];
    document.querySelectorAll('.item input[type="checkbox"]:checked').forEach(cb => {
        const index = parseInt(cb.dataset.index);
        selected.push(allAttachments[index]);
    });
    return selected;
}

document.addEventListener('DOMContentLoaded', () => {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        const tabId = tabs[0].id;
        const listDiv = document.getElementById('list');
        const status = document.getElementById('status');
        
        status.innerText = "⏳ Varrendo anexos...";
        status.className = 'loading';
        
        chrome.scripting.executeScript({
            target: {tabId: tabId},
            files: ['content.js']
        }, () => {
            setTimeout(() => {
                chrome.tabs.sendMessage(tabId, {action: "scan"}, (response) => {
                    if (!response || !response.data || response.data.length === 0) {
                        status.innerText = "Nenhum anexo encontrado.";
                        return;
                    }

                    allAttachments = response.data;
                    status.innerText = `✓ Encontrados: ${allAttachments.length} anexos`;
                    status.className = 'success';
                    
                    allAttachments.forEach((item, index) => {
                        const div = document.createElement('div');
                        div.className = 'item';
                        const badgeClass = item.type === 'external_link' ? 'badge link' : 'badge';
                        const badgeText = item.type === 'external_link' ? 'WORKDRIVE' : 'ARQUIVO';
                        div.innerHTML = `<input type="checkbox" data-index="${index}" checked><span class="${badgeClass}">${badgeText}</span><span style="flex: 1">${item.name}</span>`;
                        listDiv.appendChild(div);
                    });

                    document.getElementById('downloadBtn').style.display = 'block';

                    document.getElementById('downloadBtn').onclick = () => {
                        const selected = getSelectedAttachments();
                        if (selected.length === 0) return;
                        
                        const btn = document.getElementById('downloadBtn');
                        btn.disabled = true;
                        status.innerText = `⏳ Baixando ${selected.length} arquivo(s)...`;
                        
                        chrome.tabs.sendMessage(tabId, { 
                            action: "download", 
                            files: selected 
                        }, (response) => {
                            if (chrome.runtime.lastError) {
                                status.innerText = `❌ Erro: ${chrome.runtime.lastError.message}`;
                                status.className = 'error';
                                btn.disabled = false;
                                return;
                            }
                            
                            if (response && response.success) {
                                status.innerText = `✓ ${selected.length} download(s) iniciado(s)`;
                                status.className = 'success';
                            } else {
                                status.innerText = `❌ Erro ao iniciar downloads`;
                                status.className = 'error';
                            }
                            btn.disabled = false;
                        });
                    };
                });
            }, 1000);
        });
    });
});
