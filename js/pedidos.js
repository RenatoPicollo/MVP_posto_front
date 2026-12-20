let pedidosSignature="";
function renderPedidos() {
    return '<div class="toolbar"><div class="filter"><label>Combustível<select id="filtro-pedidos">'+optionsCombustivel(true)+'</select></label></div>'+
        button("+ Realizar pedido","novo-pedido","primary")+'</div>'+
        '<div class="kanban"><section class="lane"><div class="lane-head"><h3>Pendentes</h3><span class="lane-count" id="count-pendente">0</span></div><div id="lane-pendente"></div></section>'+
        '<section class="lane"><div class="lane-head"><h3>Concluídos</h3><span class="lane-count" id="count-concluido">0</span></div><div id="lane-concluido"></div></section></div>';
}
function cardPedido(p) {
    return '<button class="order-card" data-action="detalhe-pedido" data-id="'+esc(p.numero_pedido)+'" type="button">'+
        '<div class="order-card-top"><span class="sub">PEDIDO #'+esc(p.numero_pedido)+'</span>'+badge(p.status)+'</div>'+
        '<h3>'+esc(combustivelNome(p.combustivel))+'</h3><span class="sub">'+esc(p.nome_fornecedor)+'</span>'+
        '<div class="order-grid"><div><span>Volume</span><strong>'+litros(p.volume)+'</strong></div><div><span>Custo</span><strong>'+reais(p.custo)+'</strong></div></div>'+
        '<div class="order-meta"><span class="sub">'+(p.status==="CONCLUIDO"?"Entregue":"Previsão")+': '+dataFmt(p.data_entrega||p.data_prevista)+'</span><strong data-restante="'+esc(p.numero_pedido)+'">'+(p.status==="CONCLUIDO"?"Recebido":"—")+'</strong></div>'+
        '<div class="progress '+(p.status==="CONCLUIDO"?"completed":"")+'"><span data-progress="'+esc(p.numero_pedido)+'" style="width:'+(p.status==="CONCLUIDO"?100:0)+'%"></span></div></button>';
}
function updatePedidos(pedidos,agora) {
    if(!$("lane-pendente")) return;
    const signature=JSON.stringify(pedidos);
    if(signature!==pedidosSignature||$("lane-pendente").innerHTML==="") {
        pedidosSignature=signature;
        for(const [status,lane] of [["PENDENTE","pendente"],["CONCLUIDO","concluido"]]){
            const lista=pedidos.filter(p=>p.status===status);
            $("count-"+lane).textContent=lista.length;
            $("lane-"+lane).innerHTML=lista.length?lista.map(cardPedido).join(""):empty("Nenhum pedido",status==="PENDENTE"?"Não há entregas aguardando.":"Os pedidos entregues aparecerão aqui.");
        }
    }
    for(const p of pedidos){
        if(p.status==="CONCLUIDO") continue;
        const restante=Math.max(0,horasEntre(agora,p.data_prevista));
        const progresso=Math.max(0,Math.min(100,100*(1-restante/p.prazo_horas)));
        const el=document.querySelector('[data-restante="'+p.numero_pedido+'"]');
        if(el) el.textContent=horasFmt(restante);
        const bar=document.querySelector('[data-progress="'+p.numero_pedido+'"]');
        if(bar) bar.style.width=progresso+"%";
    }
}

let ofertasPedido=[];
async function pedidoForm() {
    const {fornecedores}=await API.fornecedores();
    if(!fornecedores.length){
        aviso("Cadastre um fornecedor antes de realizar um pedido.",true);
        return;
    }
    ofertasPedido=fornecedores;
    const grupos=new Map(fornecedores.map(f=>[f.cnpj,f.nome]));
    openModal("Realizar pedido","O número e os dados comerciais serão gerados automaticamente.",
        '<div class="fields"><label class="field full">Fornecedor *<select name="cnpj" id="pedido-fornecedor" required><option value="">Selecione</option>'+
        [...grupos.entries()].map(([cnpj,nome])=>'<option value="'+esc(cnpj)+'">'+esc(nome+" · "+cnpjFmt(cnpj))+'</option>').join("")+
        '</select></label><label class="field full">Combustível *<select name="combustivel" id="pedido-combustivel" required disabled><option value="">Escolha um fornecedor</option></select></label>'+
        '<label class="field full">Volume solicitado (L) *<input id="pedido-volume" name="volume" type="number" step="1" min="1" max="30000" required placeholder="10000"><small id="pedido-espaco">Selecione o combustível para consultar a capacidade.</small></label></div>'+
        '<div class="summary"><div class="summary-row"><span>Preço por litro</span><strong id="pedido-preco">—</strong></div>'+
        '<div class="summary-row"><span>Prazo</span><strong id="pedido-prazo">—</strong></div>'+
        '<div class="summary-row"><span>Chegada prevista</span><strong id="pedido-entrega">—</strong></div>'+
        '<div class="summary-row summary-total"><span>Custo total</span><strong id="pedido-custo">—</strong></div><div id="pedido-limite" class="summary-warning" hidden></div></div>',
        async dados=>{
            const novo=await API.realizarPedido({cnpj:dados.cnpj,combustivel:dados.combustivel,volume:Number(dados.volume)});
            await navigate("pedidos");
            aviso("Pedido #"+novo.numero_pedido+" realizado com sucesso.");
        },"Confirmar pedido");
    $("pedido-fornecedor").addEventListener("change",()=>{
        const cnpj=$("pedido-fornecedor").value;
        const lista=ofertasPedido.filter(f=>f.cnpj===cnpj);
        $("pedido-combustivel").disabled=!lista.length;
        $("pedido-combustivel").innerHTML='<option value="">Selecione</option>'+lista.map(f=>'<option value="'+esc(f.combustivel)+'">'+esc(combustivelNome(f.combustivel))+'</option>').join("");
        if(lista.length===1) $("pedido-combustivel").value=lista[0].combustivel;
        updatePedidoForm();
    });
    $("pedido-combustivel").addEventListener("change",updatePedidoForm);
    $("pedido-volume").addEventListener("input",updatePedidoForm);
    updatePedidoForm();
}
function updatePedidoForm() {
    if(!$("pedido-fornecedor")||!$("modal").open) return;
    const cnpj=$("pedido-fornecedor").value;
    const combustivel=$("pedido-combustivel").value;
    const f=ofertasPedido.find(x=>x.cnpj===cnpj&&x.combustivel===combustivel);
    const tanque=state.dados?.tanques.find(t=>t.combustivel===combustivel);
    const vol=Number($("pedido-volume").value||0);
    $("pedido-preco").textContent=f?reais(f.preco_litro,4):"—";
    $("pedido-prazo").textContent=f?f.prazo_horas+" h":"—";
    $("pedido-entrega").textContent=f&&state.dados?dataFmt(new Date(Date.parse(state.dados.data_simulada+"Z")+f.prazo_horas*3600000).toISOString().slice(0,19)):"—";
    // Arredondamento em centavos a partir do preço em décimos de milésimo.
    $("pedido-custo").textContent=f&&vol>0?reais(Math.round(vol*Math.round(Number(f.preco_litro)*10000)/100)/100):"—";
    $("pedido-espaco").textContent=tanque?"Disponível para compra: "+litros(Math.floor(tanque.volume_disponivel_compra))+" (descontados pedidos pendentes).":"Selecione o combustível.";
    const excede=!!tanque&&vol>tanque.volume_disponivel_compra;
    $("pedido-limite").hidden=!excede;
    $("pedido-limite").textContent=excede?"Volume superior ao espaço disponível.":"";
    // O servidor faz a validação definitiva de capacidade.
    $("modal-salvar").disabled=!f||!tanque||excede||!(vol>0)||!Number.isInteger(vol)||state.salvando;
}
async function detalhePedido(numero) {
    const p=await API.pedido(numero);
    const rows=[
        ["Fornecedor",p.nome_fornecedor],["CNPJ",cnpjFmt(p.cnpj)],["Combustível",combustivelNome(p.combustivel)],
        ["Volume",litros(p.volume)],["Preço por litro",reais(p.preco_litro,4)],["Prazo",p.prazo_horas+" h"],
        ["Data do pedido",dataFmt(p.data_pedido)],["Entrega prevista",dataFmt(p.data_prevista)],["Entrega realizada",dataFmt(p.data_entrega)]
    ];
    openModal("Pedido #"+p.numero_pedido,"Dados comerciais registrados no momento da compra.",
        badge(p.status)+'<div class="summary">'+rows.map(([k,v])=>'<div class="summary-row"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join("")+
        '<div class="summary-row summary-total"><span>Custo total</span><strong>'+reais(p.custo)+'</strong></div></div>');
}
