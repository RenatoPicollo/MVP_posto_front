async function renderFornecedores(filtros={}) {
    const {fornecedores}=await API.fornecedores(filtros);
    const html='<div class="panel"><div class="toolbar"><form id="filtro-fornecedores" class="filter"><label>Pesquisar<input name="q" type="search" value="'+esc(filtros.q||"")+'" placeholder="Nome ou CNPJ"></label><label>Combustível<select name="combustivel">'+optionsCombustivel(true)+'</select></label><button class="button secondary" type="submit">Buscar</button></form>'+button("+ Cadastrar fornecedor","novo-fornecedor","primary")+'</div>'+
        (fornecedores.length?'<div class="table-wrap"><table><thead><tr><th>Fornecedor / CNPJ</th><th>Combustível</th><th>Prazo</th><th>Preço por litro</th><th></th></tr></thead><tbody>'+
        fornecedores.map(f=>'<tr><td><strong>'+esc(f.nome)+'</strong><span class="sub">'+esc(cnpjFmt(f.cnpj))+'</span></td><td>'+esc(combustivelNome(f.combustivel))+'</td><td>'+f.prazo_horas+' h</td><td>'+reais(f.preco_litro,4)+'</td><td>'+button("+ Outra oferta","outra-oferta","secondary small",f.cnpj)+'</td></tr>').join("")+
        '</tbody></table></div>':empty("Nenhum fornecedor encontrado","Cadastre a primeira oferta de combustível."))+'</div>';
    return {html,fornecedores};
}
function fornecedorForm(existente=null) {
    openModal("Cadastrar fornecedor","Informe o CNPJ e uma oferta de combustível.",
        '<div class="fields"><label class="field full">CNPJ *<input name="cnpj" required maxlength="18" placeholder="00.000.000/0000-00" value="'+esc(existente?cnpjFmt(existente.cnpj):"")+'" '+(existente?"readonly":"")+'></label>'+
        '<label class="field full">Nome do fornecedor *<input name="nome" required maxlength="120" value="'+esc(existente?.nome||"")+'" '+(existente?"readonly":"")+'></label>'+
        '<label class="field full">Combustível *<select name="combustivel" required>'+optionsCombustivel()+'</select></label>'+
        '<label class="field">Prazo (horas simuladas) *<input name="prazo_horas" type="number" min="1" max="720" step="1" required placeholder="24"></label>'+
        '<label class="field">Preço por litro (R$) *<input name="preco_litro" type="number" min="0.0001" step="0.0001" max="9999.9999" required placeholder="5,1200"></label></div>',
        async dados=>{
            await API.cadastrarFornecedor({cnpj:dados.cnpj,nome:dados.nome,combustivel:dados.combustivel,prazo_horas:Number(dados.prazo_horas),preco_litro:dados.preco_litro});
            await navigate("fornecedores");
            aviso("Oferta cadastrada com sucesso.");
        });
    if(existente) {
        const cadastrados=state.fornecedores.filter(f=>f.cnpj===existente.cnpj).map(f=>f.combustivel);
        for(const o of $("modal-corpo").querySelector('[name="combustivel"]').options) {
            if(cadastrados.includes(o.value)) o.disabled=true;
        }
    }
}
