/* Shared game wording for lesson-first vocabulary packs. kind: lesson (default) | unit | grade */
window.faslnaLessonNote=function(own,added,fromGrade,total,kind){
 const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
 const count=own===1?'كلمة واحدة':own===2?'كلمتين':own<=10?ar(own)+' كلمات':ar(own)+' كلمة';
 const source=fromGrade?(added>fromGrade?'من باقي الوحدة ومن وحدات تانية في نفس الصف':'من وحدات تانية في نفس الصف'):'من باقي الوحدة';
 const who=kind==='grade'?'الصف كله':kind==='unit'?'الوحدة دي':'الدرس ده';
 const first=kind==='grade'?'كلمات الصف':kind==='unit'?'كلمات الوحدة':'كلمات الدرس';
 return who+' فيه '+count+'. كمّلنا '+source+' لحد '+ar(total)+'. '+first+' بتيجي الأول.';
};
