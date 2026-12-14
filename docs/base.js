const $=id=>document.getElementById(id), num=id=>Number($(id).value)||0
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function load(key,fallback){try{return JSON.parse(localStorage.getItem('noisy-'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('noisy-'+key,JSON.stringify(value))}catch{alert('本地存储不可用，关闭页面后更改可能丢失。')}}
