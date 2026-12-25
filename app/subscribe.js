/* 차곡차곡 연습실 · 새 문법 알림 신청 (MailerLite) */
(function(){
  var ACTION='https://assets.mailerlite.com/jsonp/2875681/forms/207167564954993791/subscribe';
  var BASE=(function(){try{return new URL('../bonus/',document.currentScript.src).href}catch(e){return '/bonus/'}})();
  var KO={title:'📬 새 문법 알림 받기 + 무료 보너스',desc:'새 문법과 워크북이 나오면 이메일로 알려 드려요. 신청을 확인하면 ‘차곡차곡 문법 한눈에 보기’(20개 문법) PDF를 메일로 보내 드려요.',consent:'새 자료 소식을 이메일로 받는 데 동의합니다. 이메일 주소만 저장하며, 메일 속 링크로 언제든 구독을 취소할 수 있어요.',btn:'신청하기',done:'확인 메일을 보냈어요! 메일 속 버튼을 누르면 보너스 PDF를 메일로 보내 드려요. (Gmail은 ‘프로모션’ 탭이나 스팸함도 확인해 주세요.)',bonus:'🎁 보너스 PDF 받기'};
  var L={
  de:{err_send:'Die Anmeldung hat leider nicht geklappt. Bitte versuche es später noch einmal.',title:'Neue Grammatik per E-Mail + Gratis-Bonus',desc:'Wir sagen dir Bescheid, wenn neue Grammatik und Arbeitsblätter erscheinen. Als Dankeschön schicken wir dir nach der Bestätigung die Übersicht „20 Grammatikmuster auf einen Blick“ (PDF) per E-Mail.',consent:'Ich möchte E-Mails über neue Materialien erhalten. Gespeichert wird nur meine E-Mail-Adresse; abmelden kann ich mich jederzeit über den Link in jeder E-Mail.',btn:'Anmelden',err_email:'Bitte prüfe deine E-Mail-Adresse.',err_consent:'Bitte setze das Häkchen bei der Einwilligung.',done:'Fast geschafft! Wir haben dir eine Bestätigungs-E-Mail geschickt. Klicke dort auf den Button – danach bekommst du das Bonus-PDF per E-Mail. (Gmail: Schau bitte im Tab „Werbung“ oder im Spam-Ordner nach.)',bonus:'Bonus-PDF herunterladen',sending:'Wird gesendet …'},
  en:{err_send:'Sorry, the sign-up didn’t go through. Please try again later.',title:'New grammar by email + free bonus',desc:'We’ll let you know when new grammar and worksheets come out. As a thank-you, we’ll email you the “20 grammar patterns at a glance” sheet (PDF) once you confirm.',consent:'I agree to receive emails about new materials. Only my email address is stored, and I can unsubscribe any time via the link in each email.',btn:'Subscribe',err_email:'Please check your email address.',err_consent:'Please tick the consent box.',done:'Almost done! We’ve sent you a confirmation email. Click the button in it – then the bonus PDF will arrive by email. (Gmail: Please check the “Promotions” tab or your spam folder.)',bonus:'Download the bonus PDF',sending:'Sending …'},
  uz:{err_send:'Afsuski, obuna qabul qilinmadi. Keyinroq qayta urinib ko‘ring.',title:'Yangi grammatika haqida email + bepul bonus',desc:'Yangi grammatika va ish varaqlari chiqqanda sizga xabar beramiz. Minnatdorchilik sifatida obunani tasdiqlaganingizdan so‘ng “20 ta grammatik shakl bir qarashda” (PDF) ni emailingizga yuboramiz.',consent:'Yangi materiallar haqida email olishga roziman. Faqat email manzilim saqlanadi va har bir xatdagi havola orqali istalgan vaqtda obunani bekor qila olaman.',btn:'Obuna bo‘lish',err_email:'Email manzilingizni tekshiring.',err_consent:'Iltimos, rozilik katagiga belgi qo‘ying.',done:'Deyarli tayyor! Sizga tasdiqlash xati yubordik. Undagi tugmani bosing – shundan so‘ng bonus PDF emailingizga keladi. (Gmail: “Promotions” bo‘limini yoki Spam papkasini tekshiring.)',bonus:'Bonus PDF ni yuklab olish',sending:'Yuborilmoqda …'},
  ru:{err_send:'К сожалению, подписка не прошла. Попробуй позже.',title:'Новая грамматика по email + бесплатный бонус',desc:'Мы сообщим, когда выйдет новая грамматика и рабочие листы. В благодарность после подтверждения мы пришлём тебе на email таблицу «20 грамматических конструкций в одной таблице» (PDF).',consent:'Я согласен(на) получать письма о новых материалах. Сохраняется только мой email; отписаться можно в любой момент по ссылке в каждом письме.',btn:'Подписаться',err_email:'Проверь адрес электронной почты.',err_consent:'Отметь, пожалуйста, согласие.',done:'Почти готово! Мы отправили письмо для подтверждения. Нажми кнопку в нём – и бонус (PDF) придёт тебе на email. (Gmail: проверь вкладку «Промоакции» или папку «Спам».)',bonus:'Скачать бонус (PDF)',sending:'Отправляем …'},
  vi:{err_send:'Rất tiếc, đăng ký chưa thành công. Vui lòng thử lại sau.',title:'Nhận email khi có ngữ pháp mới + quà miễn phí',desc:'Chúng tôi sẽ báo cho bạn khi có ngữ pháp và bài tập mới. Để cảm ơn, sau khi bạn xác nhận, chúng tôi sẽ gửi bảng “20 mẫu ngữ pháp trong một bảng” (PDF) qua email.',consent:'Tôi đồng ý nhận email về tài liệu mới. Chỉ lưu địa chỉ email của tôi, và tôi có thể hủy đăng ký bất cứ lúc nào qua đường link trong mỗi email.',btn:'Đăng ký',err_email:'Vui lòng kiểm tra địa chỉ email.',err_consent:'Vui lòng đánh dấu ô đồng ý.',done:'Sắp xong rồi! Chúng tôi đã gửi email xác nhận. Hãy bấm nút trong email đó – sau đó PDF quà tặng sẽ được gửi đến email của bạn. (Gmail: Hãy kiểm tra tab “Quảng cáo” hoặc thư rác.)',bonus:'Tải PDF quà tặng',sending:'Đang gửi …'},
  zh:{err_send:'抱歉，订阅没有成功。请稍后再试。',title:'新语法邮件提醒 + 免费福利',desc:'有新的语法和练习册时，我们会发邮件通知你。作为感谢，确认订阅后我们会把《一表看懂20个语法》（PDF）发到你的邮箱。',consent:'我同意接收有关新资料的邮件。只保存我的邮箱地址，我可以随时通过每封邮件里的链接取消订阅。',btn:'订阅',err_email:'请检查邮箱地址。',err_consent:'请勾选同意框。',done:'快完成了！我们已发送确认邮件。点击邮件里的按钮后，福利 PDF 就会发到你的邮箱。（Gmail 用户请查看“推广”标签或垃圾邮件箱。）',bonus:'下载福利 PDF',sending:'发送中……'},
  ky:{err_send:'Тилекке каршы, жазылуу кабыл алынган жок. Кийинчерээк кайра аракет кылыңыз.',title:'Жаңы грамматика тууралуу email + акысыз бонус',desc:'Жаңы грамматика жана иш баракчалары чыкканда сизге кабарлайбыз. Ыраазычылык катары жазылууну тастыктагандан кийин «20 грамматикалык үлгү бир карашта» (PDF) email’иңизге жөнөтөбүз.',consent:'Жаңы материалдар тууралуу email алууга макулмун. Email дарегим гана сакталат жана ар бир каттагы шилтеме аркылуу каалаган убакта жазылууну токтото алам.',btn:'Жазылуу',err_email:'Email дарегиңизди текшериңиз.',err_consent:'Макулдук кутучасын белгилеңиз.',done:'Дээрлик бүттү! Сизге тастыктоо катын жөнөттүк. Андагы баскычты басыңыз – андан кийин бонус PDF email’иңизге келет. (Gmail: “Promotions” бөлүмүн же Спам папкасын текшериңиз.)',bonus:'Бонус PDF жүктөп алуу',sending:'Жөнөтүлүүдө …'}
  };
  var CSS='.mlsub{background:#fff;border:2px solid #c0674a;border-radius:18px;padding:20px 20px 18px;margin:18px 0}'+
  '.mlsub h3{margin:0 0 4px;font-size:19px;color:#1f3442}.mlsub .x{color:#4f6d7a;font-style:italic;font-size:14px;margin:2px 0 0}'+
  'html[data-lang=zh] .mlsub .x{font-style:normal}.mlsub p{margin:6px 0;line-height:1.55}'+
  '.mlsub .f{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.mlsub input[type=email]{flex:1 1 220px;height:46px;border:1.5px solid #cfc6b6;border-radius:12px;padding:0 14px;font-size:16px}'+
  '.mlsub button{height:46px;border:0;border-radius:23px;background:#c0674a;color:#fff;font-weight:700;font-size:15px;padding:0 20px;cursor:pointer}.mlsub button:disabled{opacity:.6}'+
  '.mlsub label.c{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-size:13.5px;line-height:1.45;cursor:pointer}.mlsub label.c input{margin-top:3px;width:18px;height:18px;flex:0 0 auto}'+
  '.mlsub .err{color:#b3261e;font-size:14px;margin-top:8px}.mlsub .ok{background:#eef6ef;border-radius:12px;padding:12px 14px;margin-top:10px}'+
  '.mlsub a.bn{display:inline-block;margin-top:10px;background:#1f3442;color:#fff;text-decoration:none;border-radius:22px;padding:10px 18px;font-weight:700}'+
  '.mlsub .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}';
  var KO_ERR='신청이 접수되지 않았어요. 잠시 후 다시 시도해 주세요.';
  var st={status:'idle',err:'',email:''}, host=null;
  function lang(){var l=document.documentElement.getAttribute('data-lang');return L[l]?l:'de'}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function draw(){
    if(!host||!document.body.contains(host))return;
    var l=lang(),t=L[l],e=host.querySelector('input[type=email]');if(e)st.email=e.value;
    var h='<div class="mlsub"><h3>'+KO.title+'</h3><p class="x">'+esc(t.title)+'</p><p>'+KO.desc+'<br><span class="x">'+esc(t.desc)+'</span></p>';
    if(st.status==='done'){
      h+='<div class="ok"><b>'+KO.done+'</b><br><span class="x">'+esc(t.done)+'</span></div></div>';
    }else{
      h+='<form class="f" action="'+ACTION+'" method="post" target="ml-sub-frame" novalidate>'+
      '<input type="email" name="fields[email]" autocomplete="email" required aria-label="Email" placeholder="이메일 · Email" value="'+esc(st.email)+'">'+
      '<input type="hidden" name="fields[language]" value="'+l+'"><input type="hidden" name="ml-submit" value="1"><input type="hidden" name="anticsrf" value="true">'+
      '<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'+
      '<button type="submit"'+(st.status==='sending'?' disabled':'')+'>'+(st.status==='sending'?esc(t.sending):KO.btn+' · '+esc(t.btn))+'</button>'+
      '<label class="c"><input type="checkbox" class="cs"'+(st.consent?' checked':'')+'><span>'+KO.consent+'<br><span class="x">'+esc(t.consent)+'</span></span></label>'+
      (st.err?'<div class="err">'+esc(t[st.err]||KO_ERR)+(st.detail?'<br><small>('+esc(st.detail)+')</small>':'')+'</div>':'')+'</form></div>';
    }
    host.innerHTML=h;
    var f=host.querySelector('form');if(!f)return;
    host.querySelector('.cs').addEventListener('change',function(ev){st.consent=ev.target.checked});
    f.addEventListener('submit',function(ev){
      var em=f.querySelector('input[type=email]').value.trim();st.email=em;
      if(f.querySelector('.hp').value){ev.preventDefault();return}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){ev.preventDefault();st.err='err_email';draw();return}
      if(!st.consent){ev.preventDefault();st.err='err_consent';draw();return}
      ev.preventDefault();st.err='';st.status='sending';st.detail='';draw();
      var fd=new FormData(f);
      fetch(ACTION,{method:'POST',body:fd,headers:{'Accept':'application/json'}}).then(function(r){return r.text().then(function(x){var j=null;try{j=JSON.parse(x)}catch(e){}return {ok:r.ok,code:r.status,j:j,x:x}})})
      .then(function(res){
        if(res.ok&&res.j&&res.j.success!==false){st.status='done';draw();return}
        var msg=res.j&&(res.j.errors||res.j.message||res.j.error);st.status='idle';st.err='err_send';
        st.detail=(typeof msg==='string'?msg:JSON.stringify(msg||res.x||res.code)).slice(0,200);draw();
        try{console.warn('MailerLite response',res.code,res.x)}catch(e){}
      }).catch(function(){ /* CORS 등으로 응답을 못 읽으면 기존 방식(숨은 창)으로 보냄 */
        st.status='sending';draw();var f2=host.querySelector('form');if(!f2){return}
        var fr=frame(),fin=function(){if(st.status==='sending'){st.status='done';draw()}};
        fr.onload=fin;setTimeout(fin,6000);HTMLFormElement.prototype.submit.call(f2);
      });
    });
  }
  function frame(){var fr=document.getElementById('ml-sub-frame');if(!fr){fr=document.createElement('iframe');fr.name=fr.id='ml-sub-frame';fr.title='subscribe';fr.style.display='none';document.body.appendChild(fr)}return fr}
  function mount(el){
    if(!el)return;host=el;
    if(!document.getElementById('mlsub-css')){var s=document.createElement('style');s.id='mlsub-css';s.textContent=CSS;document.head.appendChild(s)}
    frame();draw();
  }
  new MutationObserver(function(){draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  window.YSsub={mount:mount};
})();
