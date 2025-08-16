import { makeAutoObservable } from "mobx";
import { v4 as uuidv4 } from "uuid";
import { autorun } from "mobx";

class ContasStore {
    contas = [];

    constructor() {
        makeAutoObservable(this);

        this.#carregarDoLocalStorage();

        autorun(() => {
            localStorage.setItem("contas", JSON.stringify(this.contas));
        });
    }

    adicionarConta(contas) {
        this.contas.push({ id: uuidv4(), ...contas });
    }

    get saldoContasTotal() {
        return this.contas.reduce((total, conta) => total + conta.saldo, 0);
    }

    #carregarDoLocalStorage() {
        const dados = localStorage.getItem("contas");
        if (dados) {
            try {
                this.contas = JSON.parse(dados);
            } catch (error) {
                console.error("ContasStore: carregarDoLocalStorage", error);
            }
        }
    }
}

export const contasStore = new ContasStore();