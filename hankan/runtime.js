export const pagesMode=!!document.querySelector('meta[name="hankan-pages"]');
const configuredOrigin=document.querySelector('meta[name="hankan-api"]')?.content;
const apiOrigin=configuredOrigin && new URL(configuredOrigin).protocol==='https:' ? new URL(configuredOrigin).origin : '';
const tokenKey='hankan-pages-session';
const verifierKey='hankan-pages-verifier';

export const markURL=new URL('./mark.svg',import.meta.url).href;
export const storageKey=pagesMode?'hankan-offline-guest-v1':'hankan-guest-v1';

export function appLocation() {
  if(!pagesMode)return new URL(location.href);
  const route=location.hash.startsWith('#/')?location.hash.slice(1):'/';
  return new URL(route,location.origin);
}

export function setAppLocation(url,replace=false) {
  const target=pagesMode?'#'+url.pathname+url.search+url.hash:url;
  if(replace)history.replaceState({},'',target);
  else history.pushState({},'',target);
}

export async function api(path,options={}) {
  if(!pagesMode)return fetch(path,options);
  if(!apiOrigin) {
    if(path==='/api/session')return Response.json({google:false,account:null});
    if(path==='/api/dictionary')return Response.json([]);
    throw Error('This version uses local browser storage.');
  }
  const headers=new Headers(options.headers);
  const token=sessionStorage.getItem(tokenKey);
  if(token)headers.set('Authorization','Bearer '+token);
  return fetch(apiOrigin+path,{...options,headers,credentials:'omit',signal:AbortSignal.timeout(5000)});
}

export async function signIn() {
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  const base64url=value=>btoa(String.fromCharCode(...value)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const verifier=base64url(bytes);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
  sessionStorage.setItem(verifierKey,verifier);
  const url=new URL('/auth/google',apiOrigin);
  url.searchParams.set('challenge',base64url(new Uint8Array(digest)));
  location.assign(url);
}

export async function finishSignIn() {
  if(!pagesMode)return false;
  const url=new URL(location.href);
  const code=url.searchParams.get('login_code');
  if(!code && url.searchParams.get('auth')!=='failed')return false;
  url.searchParams.delete('login_code');
  url.searchParams.delete('auth');
  history.replaceState({},'',url);
  const verifier=sessionStorage.getItem(verifierKey);
  sessionStorage.removeItem(verifierKey);
  if(!code || !verifier)throw Error('Google sign-in could not be completed. Please try again.');
  const result=await api('/api/handoff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,verifier})});
  const data=await result.json();
  if(!result.ok)throw Error(data.error);
  sessionStorage.setItem(tokenKey,data.token);
  return true;
}

export function clearSession() {
  if(pagesMode)sessionStorage.removeItem(tokenKey);
}

if(pagesMode) {
  const localizeLinks=()=>{
    document.querySelectorAll('#app a[href^="/"]').forEach(link=>link.setAttribute('href','#'+link.getAttribute('href')));
  };
  new MutationObserver(localizeLinks).observe(document.querySelector('#app'),{childList:true,subtree:true});
}
