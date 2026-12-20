function renderDashboard() {
    const metrics = [
        ["estoque-total","Estoque total","Capacidade total de 105.000 L"],
        ["consumo-total","Demanda atual","Soma das taxas simuladas"],
        ["alertas-total","Tanques em alerta","Nível de 25% ou inferior"],
        ["pendentes-total","Pedidos pendentes","Aguardando entrega"]
    ];
    return '<div class="metrics">'+metrics.map(m=>'<article class="metric"><span class="metric-label">'+m[1]+'</span><strong class="metric-value" id="'+m[0]+'">—</strong><span class="metric-note">'+m[2]+'</span></article>').join("")+'</div>'+
        '<div class="section-head"><div><h2>Tanques de combustível</h2><p>Estoque, consumo e previsão de esgotamento.</p></div>'+button("+ Realizar pedido","novo-pedido","primary")+'</div>'+
        '<div class="tanks">'+Object.entries(COMBUSTIVEIS).map(([k,n],i)=>tankHtml(k,n,i)).join("")+'</div>'+
        '<div class="legend"><span><i class="dot green"></i>Normal: acima de 25%</span><span><i class="dot yellow"></i>Baixo: acima de 10% até 25%</span><span><i class="dot red"></i>Crítico: até 10%</span><span class="estimate-note">Previsão mantém a taxa atual e desconsidera entregas futuras.</span></div>'+
        '<article class="panel"><div class="panel-head"><div><h2>Próximas entregas</h2><p>Pedidos pendentes por previsão de chegada.</p></div>'+button("Ver pedidos","ir-pedidos","secondary small")+'</div><div id="entregas-dashboard"></div></article>';
}
function tankHtml(k,n,i) {
    return '<article class="tank-card" id="tank-'+k+'"><div class="tank-heading"><h3>'+esc(n)+'</h3><span class="tank-number">T0'+(i+1)+'</span></div>'+
        '<div class="tank-visual" role="img" aria-label="Nível do tanque"><div class="tank-shell"><div class="tank-interior"><div class="tank-fill"></div><div class="threshold t25"></div><div class="threshold t10"></div></div></div>'+
        '<div class="scale" aria-hidden="true"><span class="s100">100%</span><span class="s50">50%</span><span class="s25">25%</span><span class="s10">10%</span><span class="s0">0%</span></div></div>'+
        '<div class="tank-balance"><strong data-field="volume">—</strong><span class="capacity" data-field="capacidade">—</span><span class="pill" data-field="nivel">—</span></div>'+
        '<div class="tank-meta"><div><span>Consumo / hora</span><strong data-field="consumo">—</strong></div>'+
        '<div><span>Tempo até zero</span><strong data-field="tempo">—</strong></div>'+
        '<div><span>Esgotamento previsto</span><strong data-field="esgotamento">—</strong></div>'+
        '<div><span>Volume a receber</span><strong data-field="pendente">—</strong></div></div></article>';
}
let entregasSignature = "";
function updateDashboard(dados) {
    if (!$("estoque-total")) return;
    $("estoque-total").textContent=litros(dados.tanques.reduce((a,t)=>a+t.volume,0),1);
    $("consumo-total").textContent=litros(dados.tanques.reduce((a,t)=>a+t.consumo_l_h,0))+"/h";
    $("alertas-total").textContent=dados.tanques.filter(t=>t.nivel!=="NORMAL").length+" / 4";
    const pendentes=dados.pedidos.filter(p=>p.status==="PENDENTE").sort((a,b)=>a.data_prevista.localeCompare(b.data_prevista));
    $("pendentes-total").textContent=pendentes.length;
    for (const t of dados.tanques) {
        const card=$("tank-"+t.combustivel);
        if(!card) continue;
        const f=nome=>card.querySelector('[data-field="'+nome+'"]');
        card.querySelector(".tank-fill").style.height=Math.max(0,Math.min(t.percentual,100))+"%";
        card.querySelector(".tank-fill").className="tank-fill "+t.nivel;
        card.querySelector(".tank-visual").setAttribute("aria-label",combustivelNome(t.combustivel)+": "+porcentagem(t.percentual));
        f("volume").textContent=litros(t.volume,2);
        f("capacidade").textContent=porcentagem(t.percentual)+" de "+litros(t.capacidade);
        f("nivel").textContent=t.volume===0?"Esgotado":NIVEIS[t.nivel];
        f("nivel").className="pill "+t.nivel;
        f("consumo").textContent=litros(t.consumo_l_h)+"/h";
        f("tempo").textContent=t.volume===0?"Esgotado":horasFmt(t.horas_ate_zero);
        f("tempo").classList.toggle("empty-stock",t.volume===0);
        f("esgotamento").textContent=dataFmt(t.data_esgotamento);
        f("pendente").textContent=litros(t.volume_pendente);
    }
    const signature=JSON.stringify(pendentes.slice(0,5));
    if (signature!==entregasSignature || $("entregas-dashboard").innerHTML==="") {
        entregasSignature=signature;
        $("entregas-dashboard").innerHTML=pendentes.length?
        '<div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Combustível</th><th>Fornecedor</th><th>Volume</th><th>Previsão</th><th></th></tr></thead><tbody>'+
        pendentes.slice(0,5).map(p=>'<tr><td>#'+esc(p.numero_pedido)+'</td><td><strong>'+esc(combustivelNome(p.combustivel))+'</strong></td><td>'+esc(p.nome_fornecedor)+'</td><td>'+litros(p.volume)+'</td><td>'+dataFmt(p.data_prevista)+'</td><td>'+button("Detalhes","detalhe-pedido","secondary small",p.numero_pedido)+'</td></tr>').join("")+
        '</tbody></table></div>':empty("Nenhuma entrega prevista","Realize um pedido para programar o abastecimento.");
    }
}
