// Service Worker para gerenciar downloads de arquivos externos

console.log('🚀 Background worker iniciado');

// Escuta pedidos de download do popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('📨 Mensagem recebida:', request.action);
    
    // Ping para manter o worker ativo
    if (request.action === "ping") {
        console.log('🏓 Pong!');
        sendResponse({ status: "alive" });
        return true;
    }
    
    if (request.action === "downloadFiles") {
        console.log(`📦 Processando ${request.files.length} arquivos...`);
        
        downloadAllFiles(request.files, sender.tab?.id).then(results => {
            console.log('✅ Download finalizado, enviando resposta');
            sendResponse({ success: true, results: results });
        }).catch(error => {
            console.error('❌ Erro no download:', error);
            sendResponse({ success: false, error: error.message });
        });
        return true; // Mantém o canal aberto para resposta assíncrona
    }
    
    return false;
});

// Função para sanitizar nome de arquivo
function sanitizeFilename(filename) {
    // Remove caracteres inválidos e substitui espaços
    return filename.replace(/[<>:"/\\|?*]/g, '_').replace(/\s+/g, '_');
}

// Função para baixar todos os arquivos (incluindo WorkDrive)
async function downloadAllFiles(files, tabId) {
    const results = [];
    
    console.log(`📥 Iniciando download de ${files.length} arquivos...`);
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const cleanFilename = sanitizeFilename(file.name);
        
        try {
            console.log(`⏳ [${i + 1}/${files.length}] Baixando: ${file.name}`);
            console.log(`   URL: ${file.url}`);
            
            // Tenta múltiplas variações da URL para garantir download
            let downloadUrl = file.url;
            
            // Para arquivos do Zoho CRM, força download binário
            if (downloadUrl.includes('ViewAttachment')) {
                // Remove query params e reconstrói
                const url = new URL(downloadUrl);
                url.searchParams.delete('downLoadMode');
                url.searchParams.append('downLoadMode', 'file');
                downloadUrl = url.toString();
            }
            
            const downloadId = await chrome.downloads.download({
                url: downloadUrl,
                filename: cleanFilename,
                conflictAction: 'uniquify',
                saveAs: false
            });
            
            results.push({ 
                success: true, 
                name: file.name, 
                downloadId: downloadId 
            });
            
            console.log(`✓ [${i + 1}/${files.length}] Baixado: ${file.name}`);
            
            // Aguarda um pouco entre downloads
            await new Promise(resolve => setTimeout(resolve, 500));
            
        } catch (error) {
            console.error(`✗ [${i + 1}/${files.length}] Erro ao baixar ${file.name}:`, error);
            results.push({ 
                success: false, 
                name: file.name, 
                error: error.message 
            });
        }
    }
    
    console.log(`✅ Download concluído: ${results.filter(r => r.success).length}/${files.length} arquivos`);
    return results;
}
