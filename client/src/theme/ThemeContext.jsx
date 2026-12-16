import { createContext,useContext,useEffect } from "react";

const tenants = {
alpha: { name: 'Alpha Corps', subdomain: 'alpha', branding: {primaryColor: '#1D4ED8', logoUrl: '' }},
beta: { name: 'Beta Labs', subdomain: 'beta', branding: {primaryColor: '#0F766E', logoUrl: '' }},
}

const ThemeContext = createContext(null);

export function ThemeProvider({children}){
  const company = window.location.hostname.split('.')[0]
  const tenant = tenants[company] || null
  const status = tenants ? 'found' : 'notfound'

  useEffect(() => {
    if(tenant ) {
      document.documentElement.style.setProperty('--primary',tenant.branding.primaryColor)
    }
  },[tenant])

  return (
    <ThemeContext.Provider value={{company,tenant,status}}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(){
  return useContext(ThemeContext)
}