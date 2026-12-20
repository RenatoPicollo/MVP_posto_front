const $ = id => document.getElementById(id);
const COMBUSTIVEIS = {
    GASOLINA_COMUM:"Gasolina comum",
    ETANOL:"Etanol",
    DIESEL:"Diesel",
    GASOLINA_ADITIVADA:"Gasolina aditivada"
};
const NIVEIS = {NORMAL:"Normal", BAIXO:"Nível baixo", CRITICO:"Crítico"};
const STATUS = {PENDENTE:"Pendente", CONCLUIDO:"Concluído"};
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const litros = (value, decimais=0) => Number(value).toLocaleString("pt-BR", {maximumFractionDigits:decimais}) + " L";
const reais = (value, casas=2) => Number(value).toLocaleString("pt-BR", {style:"currency",currency:"BRL",minimumFractionDigits:casas,maximumFractionDigits:casas});
const porcentagem = value => Number(value).toLocaleString("pt-BR", {minimumFractionDigits:1,maximumFractionDigits:1}) + "%";
const cnpjFmt = v => String(v).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
const combustivelNome = v => COMBUSTIVEIS[v] || v;
const badge = (status, texto) => '<span class="pill '+esc(status)+'">'+esc(texto||STATUS[status]||NIVEIS[status]||status)+'</span>';

// Datas simuladas são locais de Brasília, sem conversão para o fuso do navegador.
function dataFmt(value) {
    if (!value) return "—";
    const [date,time] = value.split("T");
    return date.split("-").reverse().join("/") + " " + time.slice(0,5);
}
function horasFmt(horas) {
    const minutos = Math.max(0,Math.ceil(horas*60));
    const dias = Math.floor(minutos/1440);
    const h = Math.floor(minutos%1440/60);
    const m = minutos%60;
    return (dias ? dias+"d " : "") + h+"h "+String(m).padStart(2,"0")+"min";
}
function horasEntre(inicio,fim) {
    return (Date.parse(fim+"Z")-Date.parse(inicio+"Z"))/3600000;
}
function optionsCombustivel(incluirTodos=false) {
    return (incluirTodos?'<option value="">Todos os combustíveis</option>':'<option value="">Selecione</option>') +
        Object.entries(COMBUSTIVEIS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("");
}
function empty(title, desc) {
    return '<div class="empty"><strong>'+esc(title)+'</strong>'+esc(desc)+'</div>';
}
function button(text, action, style="secondary", id="") {
    return '<button type="button" class="button '+esc(style)+'" data-action="'+esc(action)+'" data-id="'+esc(id)+'">'+esc(text)+'</button>';
}
function aviso(message="",error=false) {
    $("aviso").hidden=!message;
    $("aviso").textContent=message;
    $("aviso").className="notice"+(error?" error":"");
}

let submitModal = null;
function openModal(titulo,subtitulo,html,onSubmit=null,label="Salvar") {
    $("modal-titulo").textContent=titulo;
    $("modal-subtitulo").textContent=subtitulo;
    $("modal-corpo").innerHTML=html;
    $("modal-erro").hidden=true;
    $("modal-erro").textContent="";
    $("modal-salvar").hidden=!onSubmit;
    $("modal-salvar").textContent=label;
    $("modal-salvar").disabled=false;
    $("modal-cancelar").textContent=onSubmit?"Cancelar":"Fechar";
    submitModal=onSubmit;
    $("modal").showModal();
}
function closeModal() { $("modal").close(); submitModal=null; }
