
(function () {
  'use strict';
  var d = document, w = window, S = w.SolarcaSite || {};
  var root = d.getElementById('prediag'); if (!root) return;
  var WA = '5524992823284', ALIASES = {"fechadura": "acesso", "projeto": "infra", "outro": "orientacao"};
  var intro = d.getElementById('pd-intro'), form = d.getElementById('pd-form'), done = d.getElementById('pd-done');
  var fields = [].slice.call(form.querySelectorAll('.pd-step'));
  var count = d.getElementById('pd-count'), bar = d.getElementById('pd-bar'), fill = d.getElementById('pd-bar-fill');
  var err = d.getElementById('pd-err'), back = d.getElementById('pd-back'), next = d.getElementById('pd-next');
  var send = d.getElementById('pd-send'), review = d.getElementById('pd-review'), start = d.getElementById('pd-start');
  var summary = d.getElementById('pd-summary'), edit = d.getElementById('pd-edit');
  var cur = 0, sentAt = 0;
  var names = { recarga:"Recarga veicular", autonomia:'Autonomia, acessibilidade e segurança em casa',automacao:'Automação residencial / casa inteligente',cftv:'CFTV / câmeras',acesso:'Controle de acesso / fechaduras digitais',wifi:'Wi-Fi / redes / cabeamento',monitoramento:'Monitoramento de caixas d’água, cisternas e bombas',infra:'Projetos / infraestrutura tecnológica',orientacao:'Ainda não sei — quero orientação da Solarca' };
  // Descrições dos perfis por assunto.
  var profileDescriptions = {
    recarga: {
      'Essencial': 'Avaliar as necessidades imediatas da instalação.',
      'Integrada': 'Planejar a recarga em conjunto com a infraestrutura do imóvel.',
      'Alto padrão': 'Considerar a demanda atual e a possibilidade de ampliação.',
      'Ainda não sei — quero orientação da Solarca.': 'Definir o escopo depois de avaliar a vaga e a rotina de uso.'
    },
    autonomia: {
      'Essencial': 'Priorizar os ajustes que mais ajudam na rotina de quem mora no imóvel.',
      'Integrada': 'Combinar comandos, sensores e alertas conforme os ambientes e as necessidades.',
      'Alto padrão': 'Planejar os recursos em vários ambientes, com comandos e alertas ajustados à rotina.',
      'Ainda não sei — quero orientação da Solarca.': 'Avaliar com a Solarca quais ajustes fariam diferença no dia a dia.'
    },
    monitoramento: {
      'Essencial': 'Acompanhamento das necessidades prioritárias do reservatório ou das bombas, com possibilidade de evolução após avaliação técnica.',
      'Integrada': 'Planejamento para integrar o acompanhamento de reservatórios e bombas à operação existente, conforme viabilidade técnica.',
      'Alto padrão': 'Solução mais abrangente de supervisão e integração, definida conforme a infraestrutura e as necessidades de gestão do imóvel.',
      'Ainda não sei — quero orientação da Solarca.': 'A Solarca orienta sobre quais pontos acompanhar e o que faz sentido para sua operação.'
    }
  };
  var defaultProfiles = {};
  fields.forEach(function(f){if(f.getAttribute('data-field')==='perfil'){
    [].forEach.call(f.querySelectorAll('[data-profile]'),function(opt){
      var description=opt.querySelector('small,.pd-desc');
      if(!description)description=opt.querySelector('span span');
      if(description)defaultProfiles[opt.getAttribute('data-profile')]=description.textContent;
    });
  }});
  function updateProfiles(){var f=fields.filter(function(x){return x.getAttribute('data-field')==='perfil';})[0];
    if(!f)return;
    [].forEach.call(f.querySelectorAll('[data-profile]'),function(opt){
      var description=opt.querySelector('small,.pd-desc');
      if(!description)description=opt.querySelector('span span');
      if(description){var key=opt.getAttribute('data-profile'); description.textContent=(profileDescriptions[selected()]||{})[key]||defaultProfiles[key]||'';}
    });
  }
  var origin = '';
  try { origin = new URLSearchParams(w.location.search).get('servico') || ''; } catch(e) {}
  origin = ALIASES[origin] || origin;
  if (!names[origin]) origin = '';
  if (origin === 'autonomia') {
    form.querySelector('input[name="service"][value="monitoramento"]').closest('label').remove();
  }
  function ev(name, data) { var obj={event:name}; for(var k in data) obj[k]=data[k]; if(S.push) S.push(S.base ? S.base(obj) : obj); }
  function selected() { var n=form.querySelector('input[name="service"]:checked');return n?n.value:''; }
  function active() {
    var s=selected(); return fields.filter(function(f){
      var allowed=f.getAttribute('data-services');return !allowed || (s && allowed.split(',').indexOf(s)!==-1);
    });
  }
  function val(f) {
    var name=f.getAttribute('data-field'), opts=[].slice.call(f.querySelectorAll('input:checked'));
    if(opts.length) return opts.map(function(e){return e.value;}).join(', ');
    var field=f.querySelector('textarea'); return field?field.value.replace(/\s+/g,' ').trim():'';
  }
  function scrollClear(el) {
    var sticky=d.querySelector('.sticky-cta');if(!sticky || w.getComputedStyle(sticky).display==='none')return;
    var limit=sticky.getBoundingClientRect().top-12,box=el.getBoundingClientRect();
    if(box.bottom>limit && box.top<w.innerHeight)w.scrollBy({top:box.bottom-limit,behavior:'instant'});
  }
  function show(i, focus) {
    var items=active();if(i>=items.length)i=items.length-1;
    cur=Math.max(0,i); updateProfiles(); fields.forEach(function(f){f.hidden=true;});items[cur].hidden=false;
    count.textContent='Etapa '+(cur+1)+' de '+items.length;
    bar.setAttribute('aria-valuemax',String(items.length));bar.setAttribute('aria-valuenow',String(cur+1));
    fill.style.width=Math.round((cur+1)*100/items.length)+'%';
    next.textContent=(cur===items.length-1)?'Concluir':'Continuar';err.textContent='';
    if(focus!==false){var t=items[cur].querySelector('.pd-step-title');if(t)t.focus({preventScroll:true});}
    scrollClear(next);
  }
  function valid() {var f=active()[cur];return f.getAttribute('data-required')!=='true'||!!val(f);}
  form.addEventListener('change',function(e){
    if(e.target.name==='service'){
      // Ao mudar a solução, ocultar e excluir do resumo os campos que não pertencem ao novo fluxo.
      // Respostas permanecem no DOM para que a navegação anterior não apague dados digitados.
      if(cur===0)show(0,false);
    }
  });
  start.addEventListener('click',function(){intro.hidden=true;form.hidden=false;show(0);ev('pre_diagnostico_start',{cta_id:'prediagnostico_iniciar'});});
  back.addEventListener('click',function(){if(cur===0){form.hidden=true;intro.hidden=false;return;}show(cur-1);});
  next.addEventListener('click',function(){if(!valid()){err.textContent='Preencha esta informação para continuar.';scrollClear(next);return;}
    ev('pre_diagnostico_step',{step:cur+1});if(cur<active().length-1){show(cur+1);return;}finish();
  });
  form.addEventListener('submit',function(e){e.preventDefault();});
  function mensagem(){
    var result=['Olá, Solarca. Fiz o pré-diagnóstico pelo site.','','Solução: '+(names[selected()]||'Não identificada'),''];
    active().forEach(function(f){var id=f.getAttribute('data-field');
      if(id==='service'||id==='perfil')return;
      var value=val(f);if(value){var title=f.querySelector('.pd-step-title');result.push(title.textContent+':',value,'');}
    });
    var perfil=fields.filter(function(x){return x.getAttribute('data-field')==='perfil';})[0];
    if(active().indexOf(perfil)!==-1)result.push('Perfil de solução: '+(val(perfil)||'Ainda não definido'));
    result.push('','Gostaria de continuar o diagnóstico.');
    var source = S.origin ? S.origin().trim() : 'Origem: Site Solarca';
    result.push('', 'Canal: Pré-diagnóstico pelo site.', source);
    return result.join('\n');
  }
  function finish(){
    var message = mensagem();
    summary.textContent = message;
    review.open = false;
    send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message);
    form.hidden = true;
    done.hidden = false;
    ev('pre_diagnostico_complete',{});
    var t=done.querySelector('.pd-done-title');if(t)t.focus();scrollClear(review.querySelector('summary'));
  }
  edit.addEventListener('click',function(){
    done.hidden = true;
    form.hidden = false;
    show(0);
    fields[0].querySelector('.pd-step-title').scrollIntoView({block:'center'});
  });
  send.addEventListener('click',function(e){var now=Date.now();if(now-sentAt<4000){e.preventDefault();return;}sentAt=now;
    send.setAttribute('aria-busy','true');
    ev('pre_diagnostico_submit',{service:selected(),steps:active().length});
    var old=send.textContent;send.textContent='Abrindo o WhatsApp…';w.setTimeout(function(){send.textContent=old;send.removeAttribute('aria-busy');},4000);
  });
  d.getElementById('pd-noscript').hidden=true;intro.hidden=false;
  if(origin){var e=form.querySelector('input[name="service"][value="'+origin+'"]');if(e)e.checked=true;}
})();
