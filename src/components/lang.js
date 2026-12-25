import { createContext, useContext } from "react"
import { ID } from "../i18n.mjs"

export const Lang = createContext("en")

// t(text): the English text, or its Indonesian version on /id/.
export const useT = () => {
  const lang = useContext(Lang)
  return text => (lang === "id" && ID[text]) || text
}
