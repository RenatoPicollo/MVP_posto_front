// Endereço da API local
const API = (() => {
    const BASE = "http://127.0.0.1:5000";

    async function request(path, method = "GET", body) {
        let response;
        try {
            response = await fetch(BASE + path, {
                method,
                cache: "no-store",
                headers: body === undefined ? {} : {"Content-Type": "application/json"},
                body: body === undefined ? undefined : JSON.stringify(body)
            });
        } catch (_) {
            throw new Error("API indisponível. Inicie o app.py e verifique a conexão.");
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const detalhe = Array.isArray(data.detail) ? data.detail.map(d => d.msg).join("; ") : "";
            throw new Error(data.message || detalhe || "Erro HTTP " + response.status);
        }
        return data;
    }

    function query(filtros = {}) {
        const params = new URLSearchParams(Object.entries(filtros).filter(([,v]) => v !== "" && v != null));
        return params.size ? "?" + params.toString() : "";
    }

    return {
        estado: () => request("/estado"),
        controlarSimulador: ativo => request("/simulador", "POST", {ativo}),
        fornecedores: filtros => request("/fornecedores" + query(filtros)),
        cadastrarFornecedor: dados => request("/fornecedores", "POST", dados),
        pedidos: filtros => request("/pedidos" + query(filtros)),
        pedido: numero => request("/pedidos/" + Number(numero)),
        realizarPedido: dados => request("/pedidos", "POST", dados)
    };
})();
