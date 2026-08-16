let currentInvite = null;

// --- FUNÇÃO AUXILIAR: VERIFICA SE É O LINK DOS NOIVOS ---
function isNoivosLink() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('admin') === 'true' || urlParams.get('modo') === 'noivos';
}

// --- NAVEGAÇÃO ENTRE ABAS ---
function showTab(tabId) {
    // Esconde todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    
    // Mostra a aba selecionada
    const selectedTab = document.getElementById(`tab-${tabId}`);
    if (selectedTab) selectedTab.classList.remove('hidden');

    // Elementos do Header
    const headerLogo = document.querySelector('header a');
    const navBtns = document.querySelectorAll('.nav-btn');
    const btnAdmin = document.getElementById('btn-admin');

    // Limpa todas as cores e destaques anteriores
    navBtns.forEach(btn => {
        btn.className = "nav-btn px-3 py-1.5 transition";
    });

    if (tabId === 'inicio') {
        // --- TEMA CLARO (Para a Aba Início com Fundo Escuro) ---
        if (headerLogo) headerLogo.className = "font-cursive text-3xl font-bold transition-colors text-white";
        
        navBtns.forEach(btn => {
            btn.classList.add('text-white/80', 'hover:text-blue-300');
        });

        // Aba Início Ativa (Texto branco em negrito com borda inferior)
        const activeBtn = document.getElementById(`btn-${tabId}`);
        if (activeBtn) {
            activeBtn.classList.remove('text-white/80');
            activeBtn.classList.add('text-white', 'font-bold', 'border-b-2', 'border-white');
        }
    } else {
        // --- TEMA ESCURO (Para as outras Abas com Fundo Claro) ---
        if (headerLogo) headerLogo.className = "font-cursive text-3xl font-bold transition-colors text-blue-900";

        navBtns.forEach(btn => {
            btn.classList.add('text-slate-700', 'hover:text-blue-900');
        });

        // Aba Ativa nas outras páginas
        const activeBtn = document.getElementById(`btn-${tabId}`);
        if (activeBtn) {
            activeBtn.classList.remove('text-slate-700');
            activeBtn.classList.add('text-blue-900', 'font-bold', 'border-b-2', 'border-blue-900');
        }
    }

    // --- LÓGICA DA ABA MENSAGENS (NOIVOS vs CONVIDADOS) ---
    if (tabId === 'mensagens') {
        const guestView = document.getElementById('guest-message-view');
        const adminView = document.getElementById('admin-message-view');

        if (guestView && adminView) {
            if (isNoivosLink()) {
                // LINK DOS NOIVOS (?admin=true): Oculta o formulário e exibe APENAS a lista de mensagens
                guestView.classList.add('hidden');
                adminView.classList.remove('hidden');
                loadDBMessages();
            } else {
                // LINK DE CONVIDADO: Exibe APENAS o formulário para enviar recado
                guestView.classList.remove('hidden');
                adminView.classList.add('hidden');
            }
        }
    }

    window.location.hash = tabId;
}

// --- CONTAGEM REGRESSIVA ---
const weddingDate = new Date('2026-09-26T18:00:00').getTime();
setInterval(() => {
    const now = new Date().getTime();
    const diff = weddingDate - now;

    if (diff > 0) {
        if(document.getElementById('days')) document.getElementById('days').innerText = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        if(document.getElementById('hours')) document.getElementById('hours').innerText = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        if(document.getElementById('minutes')) document.getElementById('minutes').innerText = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        if(document.getElementById('seconds')) document.getElementById('seconds').innerText = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }
}, 1000);

// --- PAINEL ADMIN: INPUTS DINÂMICOS DE MEMBROS ---
function addMemberInput() {
    const container = document.getElementById('guests-inputs-container');
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2 guest-input-row';
    div.innerHTML = `
        <input type="text" class="guest-member-input w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-900/10 transition" placeholder="Nome do Convidado" required>
        <button type="button" onclick="removeMemberInput(this)" class="text-rose-500 hover:text-rose-700 p-2 text-sm" title="Remover">
            <i class="fa-solid fa-trash-can"></i>
        </button>
    `;
    container.appendChild(div);
}

function removeMemberInput(btn) {
    const container = document.getElementById('guests-inputs-container');
    if (container.querySelectorAll('.guest-input-row').length > 1) {
        btn.closest('.guest-input-row').remove();
    }
}

// --- PAINEL DO CASAL (ADMIN) ---
async function fetchAdminData() {
    try {
        const res = await fetch('api.php?action=get_all');
        if (!res.ok) return;
        const invites = await res.json();
        renderAdminTable(invites);
    } catch (err) {
        console.error('Erro ao carregar dados do admin:', err);
    }
}

function renderAdminTable(invites) {
    const tbody = document.getElementById('admin-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    let totalConfirmed = 0;
    let totalPending = 0;

    invites.forEach(inv => {
        const baseUrl = window.location.origin + window.location.pathname;
        const link = `${baseUrl}?c=${inv.token}#rsvp`;

        let guestsStatusHtml = inv.guests.map(g => {
            if (parseInt(g.confirmed) === 1) {
                totalConfirmed++;
                return `<span class="inline-flex items-center bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium px-2 py-0.5 rounded-md mr-1 mb-1"><i class="fa-solid fa-check text-[9px] mr-1"></i>${g.name}</span>`;
            } else if (parseInt(g.confirmed) === 0) {
                return `<span class="inline-flex items-center bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium px-2 py-0.5 rounded-md mr-1 mb-1"><i class="fa-solid fa-xmark text-[9px] mr-1"></i>${g.name}</span>`;
            } else {
                totalPending++;
                return `<span class="inline-flex items-center bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium px-2 py-0.5 rounded-md mr-1 mb-1"><i class="fa-solid fa-clock text-[9px] mr-1"></i>${g.name}</span>`;
            }
        }).join('');

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50/80 transition";
        tr.innerHTML = `
            <td class="p-4 font-semibold text-slate-800">${inv.group_name}</td>
            <td class="p-4">${guestsStatusHtml}</td>
            <td class="p-4">
                <div class="flex items-center gap-1.5">
                    <input type="text" readonly value="${link}" class="w-52 bg-slate-50 border border-slate-200 text-[11px] p-1.5 rounded-lg text-slate-500 font-mono select-all">
                    <button onclick="copiarLink('${link}', this)" class="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 font-medium">
                        <i class="fa-regular fa-copy"></i> Copiar
                    </button>
                </div>
            </td>
            <td class="p-4 text-right">
                <button onclick="deleteInvite(${inv.id})" class="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition" title="Excluir Convite">
                    <i class="fa-solid fa-trash-can text-sm"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    if (document.getElementById('stat-invites')) document.getElementById('stat-invites').innerText = invites.length;
    if (document.getElementById('stat-confirmed')) document.getElementById('stat-confirmed').innerText = totalConfirmed;
    if (document.getElementById('stat-pending')) document.getElementById('stat-pending').innerText = totalPending;
}

function copiarLink(link, btn) {
    navigator.clipboard.writeText(link);
    const originalText = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-check text-emerald-600"></i> Copiado!`;
    btn.classList.add('bg-emerald-50', 'text-emerald-700');
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('bg-emerald-50', 'text-emerald-700');
    }, 2000);
}

async function addInvite(e) {
    e.preventDefault();
    const groupName = document.getElementById('admin-group-name').value.trim();
    
    const memberInputs = document.querySelectorAll('.guest-member-input');
    const guests = [];
    memberInputs.forEach(input => {
        const val = input.value.trim();
        if (val) guests.push(val);
    });

    if (!groupName || guests.length === 0) return;

    await fetch('api.php?action=create_invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupName, guests })
    });

    document.getElementById('admin-group-name').value = '';
    const container = document.getElementById('guests-inputs-container');
    container.innerHTML = `
        <div class="flex items-center gap-2 guest-input-row">
            <input type="text" class="guest-member-input w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-900/10 transition" placeholder="Nome do Convidado (Ex: Ana)" required>
        </div>
    `;
    fetchAdminData();
}

async function deleteInvite(id) {
    if (confirm('Deseja realmente excluir este convite?')) {
        await fetch(`api.php?action=delete_invite&id=${id}`);
        fetchAdminData();
    }
}

// --- FLUXO DO ENVELOPE E CONFIRMAÇÃO ---
async function checkGuestLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('c');

    if (token) {
        const btnAdmin = document.getElementById('btn-admin');
        if (btnAdmin) btnAdmin.style.display = 'none';

        try {
            const res = await fetch(`api.php?action=get_invite&token=${token}`);
            const data = await res.json();

            if (data.success) {
                currentInvite = data.invite;
                document.getElementById('rsvp-no-link').classList.add('hidden');
                document.getElementById('rsvp-container').classList.remove('hidden');
                document.getElementById('invite-group-name').innerText = currentInvite.group_name;

                const container = document.getElementById('guests-checklist');
                container.innerHTML = '';

                currentInvite.guests.forEach((guest) => {
                    const isChecked = parseInt(guest.confirmed) === 1 ? 'checked' : '';
                    const div = document.createElement('div');
                    div.className = "flex items-center justify-between text-xs sm:text-sm py-2.5 px-3 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200/60 text-slate-800 shadow-sm";
                    div.innerHTML = `
                        <span class="font-medium text-slate-800">${guest.name}</span>
                        <label class="flex items-center gap-2 cursor-pointer font-semibold text-blue-900 hover:text-blue-700 transition">
                            <input type="checkbox" data-guest-id="${guest.id}" ${isChecked} class="rounded text-blue-900 focus:ring-blue-800 w-4 h-4">
                            <span>Confirmar</span>
                        </label>
                    `;
                    container.appendChild(div);
                });

                showTab('rsvp');
            }
        } catch(e) {
            console.error("Erro ao verificar link do convidado:", e);
        }
    }
}

// --- PRÉ-CARREGAMENTO (Garante abertura instantânea sem piscar) ---
const envelopeAbertoPreload = new Image();
envelopeAbertoPreload.src = 'images/envelope-aberto.png';

// --- ANIMAÇÃO DE ABRIR O ENVELOPE ---
function openEnvelopeProcess() {
    const img = document.getElementById('img-envelope');
    const hint = document.getElementById('envelope-hint');
    if (!img) return;

    // Define a transição CSS dinâmica para suavidade total
    img.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease';

    // 1. Esconde a legenda do clique e faz Fade Out / Encolhimento inicial no envelope
    if (hint) hint.classList.add('opacity-0', 'pointer-events-none');
    img.classList.add('scale-95', 'opacity-0');

    // 2. Troca a imagem na metade do tempo (400ms)
    setTimeout(() => {
        img.src = 'images/envelope-aberto.png';
        
        // Remove os estilos de caixa fechada e aplica a sombra fluida do PNG aberto
        img.classList.remove('shadow-2xl', 'object-cover', 'scale-95');
        img.classList.add('scale-105', 'drop-shadow-2xl');
        img.style.mixBlendMode = 'multiply';

        // Reaparece abrindo em destaque a partir do centro
        img.classList.remove('opacity-0');
    }, 400);

    // 3. Abre o modal do convite após o efeito completo (950ms)
    setTimeout(() => {
        const modal = document.getElementById('invitation-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    }, 750);
}

// --- ANIMAÇÃO DE FECHAR O ENVELOPE ---
function closeRsvpModal() {
    const modal = document.getElementById('invitation-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    const img = document.getElementById('img-envelope');
    const hint = document.getElementById('envelope-hint');
    if (!img) return;

    img.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease';

    // 1. Encolhe e faz Fade Out da imagem aberta
    img.classList.add('scale-95', 'opacity-0');

    // 2. Troca de volta para o envelope fechado no meio da animação
    setTimeout(() => {
        img.src = 'images/envelope-fechado.png';
        
        img.classList.remove('scale-105', 'drop-shadow-2xl', 'scale-95');
        img.classList.add('rounded-xl', 'shadow-2xl', 'object-cover');
        img.style.mixBlendMode = 'normal';

        // Reaparece a imagem fechada e a legenda
        img.classList.remove('opacity-0');
        if (hint) hint.classList.remove('opacity-0', 'pointer-events-none');
    }, 400);
}

async function submitRSVP(e) {
    e.preventDefault();
    if (!currentInvite) return;

    const responses = {};
    document.querySelectorAll('#guests-checklist input[type="checkbox"]').forEach(input => {
        const guestId = input.getAttribute('data-guest-id');
        responses[guestId] = input.checked ? 1 : 0;
    });

    const res = await fetch('api.php?action=submit_rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses })
    });

    const data = await res.json();
    if (data.success) {
        alert('Presença atualizada com sucesso!');
        closeRsvpModal();
        fetchAdminData();
    }
}

// --- FUNÇÕES DE MENSAGENS (MYSQL) ---

// Envia mensagem do Convidado para o Banco MySQL
async function sendDBMessage(event) {
    event.preventDefault();

    const authorInput = document.getElementById('msg-author');
    const textInput = document.getElementById('msg-text');
    const feedback = document.getElementById('msg-feedback');
    const btnSend = document.getElementById('btn-send-msg');

    const author = authorInput.value.trim();
    const text = textInput.value.trim();
    
    // Captura o token da URL caso o convidado esteja usando o link dele (?c= ou ?token=)
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('c') || urlParams.get('token') || '';

    if (!author || !text) return;

    btnSend.disabled = true;

    try {
        const response = await fetch('messages.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author: author, message: text, token: token })
        });

        const result = await response.json();

        if (result.success) {
            authorInput.value = '';
            textInput.value = '';
            feedback.classList.remove('hidden');
            setTimeout(() => feedback.classList.add('hidden'), 5000);
        } else {
            alert(result.message || 'Erro ao enviar a mensagem.');
        }
    } catch (error) {
        alert('Ocorreu um erro ao se conectar ao servidor.');
    } finally {
        btnSend.disabled = false;
    }
}

// Carrega todas as mensagens para os Noivos (Apenas Admin)
async function loadDBMessages() {
    const list = document.getElementById('messages-list-db');
    if (!list) return;

    list.innerHTML = '<p class="col-span-full text-center text-xs text-slate-400 py-8">Carregando mensagens...</p>';

    try {
        const response = await fetch('messages.php');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            list.innerHTML = result.data.map(msg => `
                <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed italic mb-4">"${msg.message}"</p>
                    <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span class="text-xs font-bold text-blue-900">${msg.author}</span>
                        <span class="text-[10px] text-slate-400 font-medium"><i class="fa-regular fa-clock"></i> ${msg.date}</span>
                    </div>
                </div>
            `).join('');
        } else {
            list.innerHTML = `
                <div class="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-100 p-6">
                    <i class="fa-regular fa-comments text-4xl text-slate-300 mb-3 block"></i>
                    <p class="text-xs text-slate-500">Nenhuma mensagem recebida até o momento.</p>
                </div>
            `;
        }
    } catch (error) {
        list.innerHTML = '<p class="col-span-full text-center text-xs text-red-500 py-8">Erro ao carregar mensagens.</p>';
    }
}

// --- INICIALIZAÇÃO DO SITE ---
window.onload = () => {
    fetchAdminData();
    checkGuestLink();

    const hash = window.location.hash.replace('#', '');
    if (['inicio', 'historia', 'dicas', 'rsvp', 'admin', 'mensagens'].includes(hash)) {
        showTab(hash);
    } else {
        showTab('inicio');
    }
};

// --- FUNÇÃO PARA GERAR E BAIXAR O PDF DO CONVITE ---
function downloadInvitePDF() {
    // 1. Pega o nome do grupo ativo ou um nome padrão
    const groupName = (currentInvite && currentInvite.group_name) 
        ? currentInvite.group_name 
        : (document.getElementById('invite-group-name')?.innerText || 'Convidado');

    // 2. Atualiza o elemento no PDF com o nome da família/grupo
    const pdfGroupName = document.getElementById('pdf-group-name');
    if (pdfGroupName) {
        pdfGroupName.innerText = groupName;
    }

    const pdfTemplate = document.getElementById('pdf-template');
    const pdfElement = document.getElementById('pdf-content');

    if (!pdfTemplate || !pdfElement) {
        alert('Erro: Estrutura do PDF não foi encontrada.');
        return;
    }

    // 3. Exibe temporariamente para a renderização do html2canvas
    pdfTemplate.classList.remove('hidden');

    // Configurações do PDF para preenchimento de página A4
    const options = {
        margin:       0,
        filename:     `Convite_Casamento_${groupName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, allowTaint: true, logging: false },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // 4. Executa a geração e o download
    html2pdf().set(options).from(pdfElement).save().then(() => {
        pdfTemplate.classList.add('hidden');
    }).catch(err => {
        console.error('Erro ao gerar o PDF:', err);
        pdfTemplate.classList.add('hidden');
        alert('Ocorreu um erro ao gerar o PDF. Verifique o console do navegador.');
    });
    
}