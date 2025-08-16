import { createContext } from "react";
import { usuarioStore } from "./usuarioStore";
import { useContext } from "react";
import { transacoesStore } from "./transacoesStore";
import { contasStore } from "./contasStore";


export const StoreContext = createContext(null);

// StoreProvider é um componente que fornece o contexto do MobX para a aplicação
// Ele envolve os componentes filhos e fornece o usuarioStore como valor do contexto
export const StoreProvider = ({ children }) => (
    <StoreContext.Provider value={{ usuarioStore, transacoesStore, contasStore }}>
        {children}
    </StoreContext.Provider>
)

export const useStoreContext = () => {
    const context = useContext(StoreContext);
    if (!context) {
        return new Error("Context não encontrado. Certifique-se de que StoreProvider está sendo usado.");
    }

    return context;
}