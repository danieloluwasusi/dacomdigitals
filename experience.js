(() => {
  // The example is a small reproducible dataset, not a claim about Dacom revenue.
  const samples={north:[25,40,38,55,68,65],south:[20,25,32,40,52,55]};
  const filter=document.getElementById('region-filter');
  if(filter){
    const bars=Array.from(document.querySelectorAll('.demo-bar')),total=document.getElementById('demo-total'),average=document.getElementById('demo-average'),chart=document.getElementById('demo-chart');
    const format=n=>Number.isInteger(n)?n+'k':n.toFixed(1)+'k';
    function update(){
      const values=filter.value==='all'?samples.north.map((n,i)=>n+samples.south[i]):samples[filter.value];
      const sum=values.reduce((a,b)=>a+b,0);
      total.textContent=format(sum);average.textContent=format(sum/values.length);
      bars.forEach((bar,i)=>{bar.setAttribute('y',String(145-values[i]));bar.setAttribute('height',String(values[i]));bar.querySelector('title').textContent=['Jan','Feb','Mar','Apr','May','Jun'][i]+': '+format(values[i]);});
      chart.setAttribute('aria-label','Sample monthly sales for '+filter.options[filter.selectedIndex].text+': '+values.map(format).join(', ')+'. Total '+format(sum));
    }
    filter.addEventListener('change',update);update();
  }
  // Testimonials are exactly sourced from Dacom's existing learner testimonial cards.
  const stories=[
    {name:'Mr. Alexander Zulu',role:'Business owner & teacher · Now a Dacom instructor',quote:'I\u2019d recommend this course to anyone looking to build real, practical data analysis skills.',asset:'a'},
    {name:'Dr. Chisoko Chipampe Ernest',role:'Medical doctor & lecturer, Zambia',quote:'The practical skills I gained in data collection, cleaning, and analysis have enhanced my research, teaching, and administrative work.',asset:'b'},
    {name:'Emmanuel Mboshoe',role:'Cameroon',quote:'I gained practical skills, learned from knowledgeable instructors, and worked on real world tasks that boosted my confidence.',asset:'c'}
  ];
  const next=document.getElementById('review-next'),prev=document.getElementById('review-prev'),dots=Array.from(document.querySelectorAll('[data-review]'));
  if(next&&prev){
    let selected=0;
    function show(index){
      selected=(index+stories.length)%stories.length;const story=stories[selected];
      document.getElementById('review-quote').textContent='“'+story.quote+'”';
      document.getElementById('review-name').textContent=story.name;
      document.getElementById('review-role').textContent=story.role;
      document.getElementById('review-original').dataset.story=story.asset;
      document.getElementById('review-counter').textContent=(selected+1)+' of '+stories.length;
      dots.forEach((d,i)=>d.setAttribute('aria-pressed',String(i===selected)));
    }
    prev.addEventListener('click',()=>show(selected-1));next.addEventListener('click',()=>show(selected+1));
    dots.forEach(dot=>dot.addEventListener('click',()=>show(Number(dot.dataset.review))));
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress=document.getElementById('reading-progress');
  if(progress){
    function updateProgress(){const range=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+(range>0?Math.min(1,scrollY/range):0)+')'}
    let pending=false;function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{updateProgress();pending=false})}
    addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);updateProgress();
  }
  if(!reduce&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}),{threshold:.09});
    document.querySelectorAll('[data-reveal]').forEach(el=>{el.classList.add('reveal-ready');observer.observe(el)});
    const counters=document.querySelectorAll('[data-count]');
    const counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const el=entry.target,max=Number(el.dataset.count),suffix=el.dataset.suffix||'',started=performance.now();counterObserver.unobserve(el);function tick(now){const f=Math.min(1,(now-started)/900);el.textContent=Math.round(max*(1-Math.pow(1-f,3)))+suffix;if(f<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}),{threshold:.3});
    counters.forEach(el=>counterObserver.observe(el));
  }
})();
