// Controlador da SPA
const state={page:"dashboard",dados:null,fornecedores:[],filtroPedido:"",salvando:false,navToken:0,conectado:false,controlando:false,versaoControle:0};
const pages={
    dashboard:["Supervisório","Acompanhamento de estoque em tempo real."],
    pedidos:["Pedidos de combustível","Acompanhe compras pendentes e entregas concluídas."],
    fornecedores:["Fornecedores","Gerencie ofertas, prazos e preços de combustível."]
};

function updateStatus(dados) {
    state.conectado=true;
    $("conexao").className="connection online";
    $("conexao").textContent="API conectada";
    $("relogio").textContent=dataFmt(dados.data_simulada);
    $("sim-status").className="sim-status "+(dados.simulador_ativo?"running":"paused");
    $("sim-status").textContent=dados.simulador_ativo?"Simulador ativo":"Simulador parado";
    atualizarControle();
}
function updateView() {
    if(!state.dados) return;
    updateStatus(state.dados);
    if(state.page==="dashboard") updateDashboard(state.dados);
    if(state.page==="pedidos") {
        const lista=state.dados.pedidos.filter(p=>!state.filtroPedido||p.combustivel===state.filtroPedido);
        updatePedidos(lista,state.dados.data_simulada);
    }
    updatePedidoForm();
}
function atualizarControle() {
    const botao=$("controle-simulador");
    const ativo=state.dados?.simulador_ativo===true;
    botao.disabled=!state.conectado||state.controlando;
    botao.classList.toggle("stop",ativo);
    botao.textContent=state.controlando?"Aguarde…":ativo?"Parar simulador":"Iniciar simulador";
}
function apiOffline() {
    state.conectado=false;
    atualizarControle();
    $("conexao").className="connection offline";
    $("conexao").textContent="API indisponível";
    $("sim-status").className="sim-status paused";
    $("sim-status").textContent="Sem conexão";
}
async function polling() {
    const versao=state.versaoControle;
    try {
        if(state.controlando) return;
        const dados=await API.estado();
        if(versao!==state.versaoControle) return;
        state.dados=dados;
        updateView();
        if($("aviso").dataset.connection==="true") {aviso();delete $("aviso").dataset.connection;}
    } catch(e) {
        if(versao!==state.versaoControle) return;
        apiOffline();
        $("aviso").dataset.connection="true";
        aviso(e.message,true);
    } finally {
        setTimeout(polling,1000);
    }
}
$("controle-simulador").addEventListener("click",async ()=>{
    if(state.controlando||!state.conectado) return;
    state.controlando=true;
    state.versaoControle++;
    atualizarControle();
    try {
        await API.controlarSimulador(!state.dados.simulador_ativo);
        state.dados=await API.estado();
        updateView();
        aviso();
    } catch(e) {
        aviso(e.message,true);
    } finally {
        state.controlando=false;
        atualizarControle();
    }
});
async function navigate(page,filtros={}) {
    const token=++state.navToken;
    state.page=page;
    $("titulo").textContent=pages[page][0];
    $("subtitulo").textContent=pages[page][1];
    document.querySelectorAll(".nav").forEach(n=>{
        const ativo=n.dataset.page===page;
        n.classList.toggle("active",ativo);
        if(ativo) n.setAttribute("aria-current","page"); else n.removeAttribute("aria-current");
    });
    aviso();
    if(page==="dashboard") {
        $("conteudo").innerHTML=renderDashboard();
        updateView();
    } else if(page==="pedidos") {
        state.filtroPedido=filtros.combustivel||"";
        $("conteudo").innerHTML=renderPedidos();
        $("filtro-pedidos").value=state.filtroPedido;
        updateView();
        try {
            let {pedidos}=await API.pedidos(filtros);
            if(token===state.navToken&&state.dados){
                // O snapshot recém recebido pelo polling evita regredir um pedido concluído.
                const atual=new Map(state.dados.pedidos.map(p=>[p.numero_pedido,p]));
                pedidos=pedidos.map(p=>atual.get(p.numero_pedido)?.status==="CONCLUIDO"?atual.get(p.numero_pedido):p);
                updatePedidos(pedidos,state.dados.data_simulada);
            }
        } catch(e){if(token===state.navToken) aviso(e.message,true);}
    } else {
        $("conteudo").innerHTML='<div class="panel empty">Carregando fornecedores…</div>';
        try {
            const result=await renderFornecedores(filtros);
            if(token!==state.navToken) return;
            state.fornecedores=result.fornecedores;
            $("conteudo").innerHTML=result.html;
            $("filtro-fornecedores").elements.combustivel.value=filtros.combustivel||"";
        } catch(e){if(token===state.navToken){aviso(e.message,true);$("conteudo").innerHTML=empty("Sem conexão","Verifique a API e tente novamente.");}}
    }
}
document.addEventListener("click",async e=>{
    const nav=e.target.closest("[data-page]");
    const acao=e.target.closest("[data-action]");
    try {
        if(nav) {await navigate(nav.dataset.page);window.scrollTo(0,0);}
        else if(acao) {
            switch(acao.dataset.action) {
                case "novo-fornecedor": fornecedorForm(); break;
                case "outra-oferta": {
                    const {fornecedores}=await API.fornecedores();
                    state.fornecedores=fornecedores;
                    fornecedorForm(fornecedores.find(f=>f.cnpj===acao.dataset.id));
                    break;
                }
                case "novo-pedido": await pedidoForm(); break;
                case "detalhe-pedido": await detalhePedido(acao.dataset.id); break;
                case "ir-pedidos": await navigate("pedidos"); break;
            }
        }
    } catch(err){aviso(err.message,true);}
});
$("conteudo").addEventListener("submit",async e=>{
    if(e.target.id!=="filtro-fornecedores") return;
    e.preventDefault();
    await navigate("fornecedores",Object.fromEntries(new FormData(e.target)));
});
$("conteudo").addEventListener("change",async e=>{
    if(e.target.id==="filtro-pedidos") await navigate("pedidos",{combustivel:e.target.value});
});
$("modal-fechar").addEventListener("click",()=>{if(!state.salvando) closeModal();});
$("modal-cancelar").addEventListener("click",()=>{if(!state.salvando) closeModal();});
$("modal").addEventListener("cancel",e=>{if(state.salvando)e.preventDefault();});
$("modal-form").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!submitModal||state.salvando) return;
    state.salvando=true;
    $("modal-salvar").disabled=true;
    $("modal-erro").hidden=true;
    try {
        await submitModal(Object.fromEntries(new FormData(e.target)));
        closeModal();
        // Atualiza após a compra sem aguardar o próximo ciclo.
        state.dados=await API.estado();
        updateView();
    } catch(err) {
        if($("modal").open) {
            $("modal-erro").textContent=err.message;
            $("modal-erro").hidden=false;
        } else aviso(err.message,true);
    } finally {
        state.salvando=false;
        $("modal-salvar").disabled=false;
        updatePedidoForm();
    }
});
navigate("dashboard");
polling();
