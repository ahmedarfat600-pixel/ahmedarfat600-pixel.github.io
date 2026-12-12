/* Shared game wording for lesson-first vocabulary packs. */
window.faslnaLessonNote=function(own,added,fromGrade,total){
 const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
 const count=own===1?'كلمة واحدة':own===2?'كلمتين':own<=10?ar(own)+' كلمات':ar(own)+' كلمة';
 const source=fromGrade?(added>fromGrade?'من باقي الوحدة ومن وحدات تانية في نفس الصف':'من وحدات تانية في نفس الصف'):'من باقي الوحدة';
 return 'الدرس ده فيه '+count+'. كمّلنا '+source+' لحد '+ar(total)+'. كلمات الدرس بتيجي الأول.';
};
