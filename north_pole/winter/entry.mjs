const returning=new URLSearchParams(location.search).get('resume')==='1'
if(returning)await import('./app.mjs')
else location.replace('../commission/')
