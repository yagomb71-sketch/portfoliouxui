/* Google Ads: conversão "Clique no WhatsApp".
   Preencha os dois valores abaixo depois de criar a ação de conversão no Google Ads. */
var AW_ID = '';          // ex.: 'AW-123456789'
var AW_LABEL = '';       // ex.: 'AbCdEfGhIjK'
(function(){
  if(!AW_ID) return;
  var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+AW_ID;document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',AW_ID);
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');if(a&&AW_LABEL)gtag('event','conversion',{send_to:AW_ID+'/'+AW_LABEL});},true);
})();
