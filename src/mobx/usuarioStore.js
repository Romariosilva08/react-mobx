import { autorun, makeAutoObservable, reaction } from "mobx";

const DIAS_DO_MES = 30;
const DIAS_DA_SEMANA = 7;

class UsuarioStore {
    nome = "";
    renda = 0;
    objetivoFinanceiro = "";
    orcamentoDiario = 0;
    metas = {
        economizar: 0.2,
        investir: 0.5,
        "controlar-gastos": 0.8,
    }

    objetivosTipos = {
        economizar: "Economizar",
        investir: "Investir",
        "controlar-gastos": "Controlar gastos"
    };

    constructor() {
        // Fazendo a auto-observação para que o MobX possa rastrear as mudanças
        // e atualizar os componentes que dependem deste store automaticamente
        makeAutoObservable(this);
        this.#carregarDoLocalStorage();


        //O autorun() é um tipo de derivação conhecida como reaction ou reações, e serve para adicionar um efeito colateral (side effect) na aplicação. O efeito colateral que buscamos neste caso é salvar os dados do usuário no local storage toda vez que esses dados mudarem.
        autorun(() => {
            const userState = {
                nome: this.nome,
                renda: this.renda,
                objetivoFinanceiro: this.objetivoFinanceiro,
                orcamentoDiario: this.orcamentoDiario
            };

            localStorage.setItem("usuario", JSON.stringify(userState));
        });

        // A primeira função gerará os dados da reação, enquanto a segunda adicionará o efeito colateral.
        // Na primeira função, queremos retornar this.orcamentoDiario, que são os dados da aplicação. Essa função recuperará os dados do orçamento diário
        reaction(() => this.orcamentoDiario, () => console.log("Orçamento diário atualizado:", this.orcamentoDiario));
    }

    definiDadosUsuario({ nome, renda, objetivoFinanceiro }) {
        this.nome = nome;
        this.renda = renda;
        this.objetivoFinanceiro = objetivoFinanceiro;
        this.calculaOrcamentoDiario();
        this.calculaOrcamentoSemanal();

    }


    // Método para calcular o orçamento diário com base na renda mensal e já defini o estado de orcamentoDiario com o valor da continha da renda mensal dividido por 30 dias
    calculaOrcamentoDiario() {
        this.orcamentoDiario = Math.floor(this.renda / DIAS_DO_MES);
    }

    atualizaOrcamentoDiario(transacao) {
        const valor = Math.abs(transacao.valor);
        if (transacao.tipo != "receita") {
            this.orcamentoDiario -= valor;
            return
        }
        this.orcamentoDiario += valor;
    }

    atualizaOrcamentoComSaldo(saldo) {
        this.orcamentoDiario += parseFloat(saldo);
    }

    calculaOrcamentoSemanal() {
        this.orcamentoSemanal = Math.floor(this.renda / DIAS_DA_SEMANA);
    }

    get objetivoFinanceiroAtual() {
        if (!this.objetivosTipos[this.objetivoFinanceiro]) {
            return null;
        }

        return this.objetivosTipos[this.objetivoFinanceiro];
    }

    // Método para atualizar o orçamento diário quando a renda mensal é alterada
    get progressoMeta() {
        if (!this.metas[this.objetivoFinanceiro]) {
            return 0;
        }
        // Calcula o progresso da meta com base no orçamento diário e na renda mensal
        const meta = this.renda * this.metas[this.objetivoFinanceiro];

        // Se o objetivo for economizar, investir ou controlar gastos, calcula o progresso com base no orçamento diário
        if (this.objetivoFinanceiro === "controlar-gastos") {
            return (((meta - this.orcamentoDiario) / meta) * 100).toFixed(2);
        }

        // Caso contrário, calcula o progresso com base no orçamento diário
        return ((this.orcamentoDiario / meta) * 100).toFixed(2);
    }

    // método privado porque não queremos que alguém tenha acesso a ele fora da nossa classe, já que ele será utilizado apenas internamente para recuperar os dados do usuário e atualizar nosso estado com base no que temos no local storage.
    #carregarDoLocalStorage() {
        const dados = localStorage.getItem('usuario');

        if (dados) {
            try {
                const { nome, renda, objetivoFinanceiro, orcamentoDiario } = JSON.parse(dados);
                this.nome = nome;
                this.renda = renda;
                this.objetivoFinanceiro = objetivoFinanceiro;
                this.orcamentoDiario = orcamentoDiario;
            } catch (error) {
                console.error("UsuarioStore: carregarDadosDoLocalStorage", error);
            }
        }
    };
}

export const usuarioStore = new UsuarioStore();