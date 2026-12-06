// Content from user-supplied posters; dates for winter 2027 confirmed in chat.
export function learningPatterns({group,p,h,img,button,actions,section,head,detail,list,intro,href,asset}, learning) {
  const campLine='https://lin.ee/ZUA3xsj';
  const signup='https://www.surveycake.com/s/Qlr36';
  const teaser=section(head('WINTER 2027','2027 寒假，一起打桌球。','2026/12/20 前報名享早鳥85折。特訓班與個人班，北投會館、板橋捷運、南港展覽館桌球場。')+actions(button('查看梯次與報名 ↗',href('/winter-camp-2027/')),button('課程流程與四階段課綱 ↗',href('/learning/'),true)));
  const camp=intro('WINTER CAMP / 2027','2027 桌球寒假課程','從特訓到個人練習，安排一段充滿活動與進步的寒假。')
    +section(p('2026/12/20 前報名享早鳥85折。','lp-notice')+actions(button('前往線上報名 ↗',signup),button('本活動 LINE 洽詢 ↗',campLine,true))+group('lp-grid-2',group('lp-course',h('特訓班',2)+p('3小時／堂，NT$1,000；3人成班。')+p('時段：上午09:00–12:00、下午14:00–17:00。請於報名時選擇場地及時段。'))+group('lp-course',h('個人班',2)+p('1小時／堂，NT$1,000。')+p('個人班日期、教練及可約時段，請透過本活動LINE確認。'))))
    +section(head('DATES & FEES','選擇你的梯次。','以下為海報列示原價；早鳥優惠適用條件及實付金額於報名時確認。')+group('lp-grid-3',group('lp-course',h('第一梯次',3)+p('2027/1/21、1/22（共2天）')+p('原價 NT$2,000'))+group('lp-course',h('第二梯次',3)+p('2027/1/25–1/29（共5天）')+p('原價 NT$5,000'))+group('lp-course',h('第三梯次',3)+p('2027/2/1–2/4（共4天）')+p('原價 NT$4,000'))))
    +section(head('VENUES','上課地點')+list(['北投會館桌球場','板橋捷運桌球場','南港展覽館桌球場'])+p('各場地開班、適合年齡與程度、剩餘名額及集合位置，請透過報名表或活動LINE確認。')+actions(button('選擇場地與梯次 ↗',signup),button('了解課程流程 ↗',href('/learning/'),true)))
    +section(head('COURSE POSTER','招生海報')+img('winter-camp-2027.jpg','2027桌球寒假課程海報：三梯次、特訓班、個人班及早鳥85折資訊')+p('海報年份補充：課程為2027年1–2月；早鳥截止為2026年12月20日。')+actions(button('前往線上報名 ↗',signup),button('活動 LINE @233raawc ↗',campLine,true)));
  const guide=intro('LEARNING & PROGRESS','看見每一階段的進步。','認識冬夏令營課程流程、初階到菁英的五日課綱，以及檢定考試與學員盃。')
    +section(head('A THREE-HOUR SESSION','3小時課程流程','以下以09:00–12:00場次示範；實際安排依場次及學員程度調整。')+learning.flow.map(step=>group('lp-course',h(step.time+'｜'+step.title,3)+p(step.description+'（'+step.minutes+'分鐘）'))).join('')+img('camp-flow.jpg','冬夏令營3小時流程：暖身10分鐘、基本功50分鐘、休息10分鐘、對打50分鐘、休息10分鐘、發接球20分鐘、遊戲體能30分鐘'))
    +section(head('FOUR LEVELS','從初階到菁英的五日課綱','這是五日營隊的課綱參考。兩日或四日梯次由教練依天數、程度安排，並非每個梯次都完整照表進行。')+group('lp-grid-2',learning.levels.map(level=>group('lp-course',h(level.name,3)+p(level.audience)+list(level.days.map((day,i)=>'Day '+(i+1)+'｜'+day))+p('課程目標：'+level.goal))).join(''))+p(`<a href="${asset('camp-curriculum.jpg')}">查看四階段課綱原圖 ↗</a>`))
    +section(head('ASSESSMENT & MATCHES','檢定考試與學員盃')+p('透過檢定檢視課堂進度與學習成果，在學員盃中練習實際運用、運動家精神與耐挫力。由教練協助選擇適合程度與組別。')+group('lp-faq',learning.qa.map(item=>detail(item.question,p(item.answer))).join(''))+actions(button('向分店確認檢定與比賽 ↗',href('/locations/'))))
    +section(head('REFERENCE POSTERS','活動海報參考','下列海報未標年份，所列8/29、8/30及費用屬原公告參考。本期日期、場地、費用與報名狀態，請向分店確認。')+group('lp-grid-2',group('lp-course',h('檢定考試海報',3)+p('原公告：8/29（六）14:30報到、15:00開始，報名費300元。可透過LINE或櫃台填表報名；通過者給予贈書與榮譽榜，報名者加100分點數。')+p(`<a href="${asset('assessment-reference.jpg')}">查看原檢定海報 ↗</a>`))+group('lp-course',h('學員盃海報',3)+p('原公告：8/30（日）14:30報到、15:00開始，地點待確認，報名費300元。採分組與讓分制度；前三名頒發獎品與獎狀。')+p(`<a href="${asset('student-cup-reference.jpg')}">查看原學員盃海報 ↗</a>`)))+p(`<a href="${asset('assessment-qa.jpg')}">查看檢定與學員盃Q&A原圖 ↗</a>`))
    +section(actions(button('查看2027寒假招生 ↗',href('/winter-camp-2027/')),button('找分店與教練洽詢 ↗',href('/locations/'),true)));
  return {teaser,camp,guide};
}
