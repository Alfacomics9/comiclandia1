const sampleComics = [{"id": "c1", "title": "Astro-Heroes #1", "editorial": "SpacePress", "genre": "Ciencia ficci\u00f3n", "price": 199.0, "stock": 8, "cover": "img/cover_1.jpg"}, {"id": "c2", "title": "Drag\u00f3n de Fuego", "editorial": "MitoComics", "genre": "Fantas\u00eda", "price": 149.0, "stock": 12, "cover": "img/cover_2.jpg"}, {"id": "c3", "title": "Noir City Tales", "editorial": "RetroPub", "genre": "Noir", "price": 129.0, "stock": 5, "cover": "img/cover_3.jpg"}, {"id": "c4", "title": "SuperChico Vol.2", "editorial": "V\u00e9rtice", "genre": "Superh\u00e9roes", "price": 89.0, "stock": 20, "cover": "img/cover_4.jpg"}, {"id": "c5", "title": "Mundos Paralelos", "editorial": "SpacePress", "genre": "Ciencia ficci\u00f3n", "price": 179.0, "stock": 4, "cover": "img/cover_5.jpg"}, {"id": "c6", "title": "Samur\u00e1i Sombra", "editorial": "NipponArt", "genre": "Aventura", "price": 139.0, "stock": 6, "cover": "img/cover_6.jpg"}, {"id": "c7", "title": "CiberPunk 2199", "editorial": "NeoStudio", "genre": "Ciencia ficci\u00f3n", "price": 169.0, "stock": 7, "cover": "img/cover_7.jpg"}, {"id": "c8", "title": "Historias del Barrio", "editorial": "IndiePress", "genre": "Drama", "price": 99.0, "stock": 10, "cover": "img/cover_8.jpg"}];
(function(){
const LS = { get:function(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}}, set:function(k,v){localStorage.setItem(k,JSON.stringify(v))} };
if(!LS.get('comiclandia_catalog')) LS.set('comiclandia_catalog', sampleComics);
if(!LS.get('comiclandia_users')) LS.set('comiclandia_users', []);
if(!LS.get('comiclandia_orders')) LS.set('comiclandia_orders', []);
if(!LS.get('comiclandia_cart')) LS.set('comiclandia_cart', { items: [] });
document.addEventListener('DOMContentLoaded', function(){
  const catalogGrid = document.getElementById('catalogGrid');
  const searchInput = document.getElementById('search');
  const filterEditorial = document.getElementById('filterEditorial');
  const filterGenero = document.getElementById('filterGenero');
  const cartCount = document.getElementById('cartCount');
  const btnCart = document.getElementById('btnCart');
  const cartModal = document.getElementById('cartModal');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const btnCloseCart = document.getElementById('btnCloseCart');
  const btnCheckout = document.getElementById('btnCheckout');
  const btnLogin = document.getElementById('btnLogin');
  const loginModal = document.getElementById('loginModal');
  const btnCloseLogin = document.getElementById('btnCloseLogin');
  const showRegister = document.getElementById('showRegister');
  const registerWrap = document.getElementById('registerWrap');
  const previewBtn = document.getElementById('showCatalog');
  const preventaSection = document.getElementById('preventaSection');
  const catalogSection = document.getElementById('catalogSection');
  const checkoutModal = document.getElementById('checkoutModal');
  const btnCloseCheckout = document.getElementById('btnCloseCheckout');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const contactForm = document.getElementById('contactForm');
  const preventaForm = document.getElementById('preventaForm');
  const checkoutForm = document.getElementById('checkoutForm');
  var catalog = LS.get('comiclandia_catalog', []);
  var cart = LS.get('comiclandia_cart', {items: []});
  var currentUser = LS.get('comiclandia_currentUser', null);
  var orders = LS.get('comiclandia_orders', []);
  var users = LS.get('comiclandia_users', []);
  function populateFilters(){
    var editoriales = Array.from(new Set(catalog.map(function(c){return c.editorial})));
    var generos = Array.from(new Set(catalog.map(function(c){return c.genre})));
    filterEditorial.innerHTML = '<option value="">Todas editoriales</option>';
    filterGenero.innerHTML = '<option value="">Todos los géneros</option>';
    editoriales.forEach(function(e){ filterEditorial.insertAdjacentHTML('beforeend', '<option value="'+e+'">'+e+'</option>'); });
    generos.forEach(function(g){ filterGenero.insertAdjacentHTML('beforeend', '<option value="'+g+'">'+g+'</option>'); });
  }
  function renderCatalog(data){
    catalogGrid.innerHTML = '';
    if(!data.length) catalogGrid.innerHTML = '<div class="card">No se encontraron cómics.</div>';
    data.forEach(function(c){
      var div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = '\
      <div class="cover"><img src="'+c.cover+'" alt="'+c.title+'" style="max-width:100%;height:100%;object-fit:cover;border-radius:6px"></div>\
      <h3>'+c.title+'</h3>\
      <p class="muted">'+c.editorial+' • '+c.genre+'</p>\
      <p class="price">$'+c.price.toFixed(2)+'</p>\
      <div style="display:flex;gap:8px;margin-top:8px">\
        <button class="btn add-cart" data-id="'+c.id+'">Agregar</button>\
        <button class="btn" onclick="viewDetail(\''+c.id+'\')">Ver</button>\
      </div>';
      catalogGrid.appendChild(div);
    });
    document.querySelectorAll('.add-cart').forEach(function(b){ b.addEventListener('click', function(e){ var id = e.currentTarget.dataset.id; addToCart(id); }); });
  }
  function refreshCartUI(){ cartCount.textContent = cart.items.reduce(function(s,i){return s+i.qty},0); LS.set('comiclandia_cart', cart); }
  function openCart(){ populateCartModal(); cartModal.classList.remove('hidden'); }
  function closeCart(){ cartModal.classList.add('hidden'); }
  function populateCartModal(){
    cartItemsEl.innerHTML = '';
    if(!cart.items.length){ cartItemsEl.innerHTML = '<div class="card">Carrito vacío.</div>'; cartTotalEl.textContent = '0.00'; return; }
    var total = 0;
    cart.items.forEach(function(item){
      var c = catalog.find(function(x){return x.id===item.id});
      var line = document.createElement('div');
      line.className='card';
      line.style.display='flex'; line.style.justifyContent='space-between'; line.style.alignItems='center';
      line.innerHTML = '<div><strong>'+c.title+'</strong><div style="font-size:12px;color:#666">'+c.editorial+' · '+c.genre+'</div></div><div style="text-align:right"><div>$'+(c.price*item.qty).toFixed(2)+'</div><div style="font-size:12px">Cant: <input type="number" min="1" value="'+item.qty+'" data-id="'+item.id+'" class="cart-qty" style="width:56px"></div><div style="margin-top:6px"><button class="btn remove-item" data-id="'+item.id+'">Eliminar</button></div></div>';
      cartItemsEl.appendChild(line);
      total += c.price*item.qty;
    });
    cartTotalEl.textContent = total.toFixed(2);
    document.querySelectorAll('.cart-qty').forEach(function(inp){ inp.addEventListener('change', function(e){ var id = e.target.dataset.id; var val = parseInt(e.target.value) || 1; var it = cart.items.find(function(i){return i.id===id}); if(it) it.qty = val; LS.set('comiclandia_cart', cart); refreshCartUI(); populateCartModal(); }); });
    document.querySelectorAll('.remove-item').forEach(function(b){ b.addEventListener('click', function(e){ var id = e.currentTarget.dataset.id; cart.items = cart.items.filter(function(i){return i.id!==id}); LS.set('comiclandia_cart', cart); refreshCartUI(); populateCartModal(); }); });
  }
  function addToCart(id){ var exists = cart.items.find(function(i){return i.id===id}); if(exists){ exists.qty += 1; } else cart.items.push({id: id, qty:1}); LS.set('comiclandia_cart', cart); refreshCartUI(); alert('Artículo agregado al carrito'); }
  window.viewDetail = function(id){ var c = catalog.find(function(x){return x.id===id}); alert(c.title + '\n\nEditorial: ' + c.editorial + '\nGénero: ' + c.genre + '\nPrecio: $' + c.price.toFixed(2) + '\nStock: ' + c.stock); }
  function applyFiltersAndRender(){ var q = (searchInput.value || '').toLowerCase().trim(); var ed = filterEditorial.value; var gen = filterGenero.value; var sort = document.getElementById('sortSelect').value; var data = catalog.filter(function(c){ return (!q || c.title.toLowerCase().includes(q)) && (!ed || c.editorial===ed) && (!gen || c.genre===gen); }); if(sort==='price-asc') data.sort(function(a,b){return a.price-b.price}); if(sort==='price-desc') data.sort(function(a,b){return b.price-a.price}); renderCatalog(data); }
  function registerUser(name,email,pass){ if(users.find(function(u){return u.email===email})){ alert('El email ya existe'); return false; } users.push({name: name, email: email, pass: pass}); LS.set('comiclandia_users', users); alert('Cuenta creada. Inicia sesión.'); return true; }
  function loginUser(email,pass){ var u = users.find(function(x){return x.email===email && x.pass===pass}); if(!u){ alert('Credenciales inválidas'); return false; } currentUser = u; LS.set('comiclandia_currentUser', currentUser); alert('Bienvenido ' + u.name); btnLogin.textContent = 'Hola, ' + u.name; loginModal.classList.add('hidden'); return true; }
  function logoutUser(){ currentUser = null; LS.set('comiclandia_currentUser', null); btnLogin.textContent = 'Iniciar sesión'; }
  function simulatePayment(order){ return new Promise(function(res){ setTimeout(function(){ res({ success: true, id: 'PAY' + Date.now() }); }, 1000); }); }
  function createOrder(order){ orders.push(order); LS.set('comiclandia_orders', orders); }
  // bindings and initial render
  populateFilters(); applyFiltersAndRender(); refreshCartUI();
  document.getElementById('showCatalog').addEventListener('click', function(){ catalogSection.scrollIntoView({behavior:'smooth'}); });
  searchInput.addEventListener('input', applyFiltersAndRender);
  filterEditorial.addEventListener('change', applyFiltersAndRender);
  filterGenero.addEventListener('change', applyFiltersAndRender);
  document.getElementById('sortSelect').addEventListener('change', applyFiltersAndRender);
  btnCart.addEventListener('click', openCart);
  btnCloseCart.addEventListener('click', closeCart);
  btnCheckout.addEventListener('click', function(){ if(!cart.items.length){ alert('Carrito vacío'); return; } checkoutModal.classList.remove('hidden'); });
  btnCloseCheckout.addEventListener('click', function(){ checkoutModal.classList.add('hidden'); });
  btnLogin.addEventListener('click', function(){ loginModal.classList.remove('hidden'); });
  btnCloseLogin.addEventListener('click', function(){ loginModal.classList.add('hidden'); });
  showRegister.addEventListener('click', function(e){ e.preventDefault(); registerWrap.classList.toggle('hidden'); });
  if(registerForm) registerForm.addEventListener('submit', function(e){ e.preventDefault(); var name = document.getElementById('regName').value.trim(); var email = document.getElementById('regEmail').value.trim(); var pass = document.getElementById('regPass').value; if(registerUser(name,email,pass)){ registerForm.reset(); registerWrap.classList.add('hidden'); } });
  if(loginForm) loginForm.addEventListener('submit', function(e){ e.preventDefault(); var email = document.getElementById('loginEmail').value.trim(); var pass = document.getElementById('loginPass').value; if(loginUser(email,pass)){ loginForm.reset(); } });
  contactForm.addEventListener('submit', function(e){ e.preventDefault(); alert('Mensaje enviado. Gracias por contactarnos!'); if(document.getElementById('subscribe').checked) alert('Suscripción registrada (simulado).'); contactForm.reset(); });
  preventaForm.addEventListener('submit', function(e){ e.preventDefault(); var t = document.getElementById('preTitulo').value || 'Solicitud'; var qty = parseInt(document.getElementById('preCant').value) || 1; var priceEstimate = 120 * qty; var r = document.getElementById('preventaResult'); r.classList.remove('hidden'); r.innerHTML = '<div class="card"><strong>' + t + '</strong><div>Estimado: $' + priceEstimate.toFixed(2) + ' (demo)</div></div>'; });
  checkoutForm.addEventListener('submit', async function(e){ e.preventDefault(); var total = cart.items.reduce(function(s,it){ var c = catalog.find(function(x){return x.id===it.id}); return s + (c.price*it.qty); },0); var order = { id: 'ORD' + Date.now(), user: currentUser ? currentUser.email : 'anon', name: document.getElementById('payName').value, address: document.getElementById('payAddress').value, method: document.getElementById('payMethod').value, items: cart.items, total: total, status: 'Procesando', created: new Date().toISOString() }; var result = await simulatePayment(order); if(result.success){ order.status = 'Pagado'; order.paymentId = result.id; createOrder(order); order.items.forEach(function(it){ var c = catalog.find(function(x){return x.id===it.id}); if(c) c.stock = Math.max(0, c.stock - it.qty); }); LS.set('comiclandia_catalog', catalog); LS.set('comiclandia_orders', orders); cart = {items: []}; LS.set('comiclandia_cart', cart); refreshCartUI(); checkoutModal.classList.add('hidden'); cartModal.classList.add('hidden'); alert('Pago exitoso. ¡Gracias por tu compra!'); applyFiltersAndRender(); } else { alert('Pago fallido (simulado). Intenta de nuevo.'); } });
}); })();