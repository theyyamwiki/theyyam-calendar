/* എല്ലാ സേവനങ്ങളും ഒരിടത്ത്: [key, പേര്, name, വിവരണം, description] */
var SRV=[
["stay","താമസം","Stay","കാവുകൾക്ക് അടുത്തുള്ള ഹോംസ്റ്റേ, ലോഡ്ജ്.","Homestays and lodges near the kavus."],
["vehicle","വാഹനം","Vehicle","കാവിലേക്ക് ഓട്ടോ, ടാക്സി, വാടക വാഹനം.","Autos, taxis and hired vehicles to the kavu."],
["guide","തെയ്യം ഗൈഡ്","Theyyam Guide","തെയ്യവും ചടങ്ങുകളും പറഞ്ഞുതരുന്ന പ്രാദേശിക ഗൈഡ്.","Local guides who explain Theyyam and its rituals."],
["photo","ഫോട്ടോ-വീഡിയോ","Photo & Video","കളിയാട്ടത്തിന് ഫോട്ടോ, വീഡിയോ സേവനം.","Photography and videography for festivals."],
["aniyalam","അണിയലം","Costumes","തെയ്യം അണിയലങ്ങളും ആഭരണങ്ങളും.","Theyyam costumes and ornaments."],
["vadyam","വാദ്യങ്ങൾ","Percussion","ചെണ്ട, ഇലത്താളം തുടങ്ങിയ വാദ്യങ്ങൾ.","Chenda, elathalam and other instruments."],
["kazhcha","കാഴ്ച","Procession","കാഴ്ചവരവിനുള്ള ദൃശ്യങ്ങളും അലങ്കാരങ്ങളും.","Tableaux and decorations for processions."],
["ayudham","തിരുവായുധം","Sacred Arms","തിരുവായുധങ്ങളുടെ നിർമ്മാണവും അറ്റകുറ്റപ്പണിയും.","Making and care of ceremonial arms."],
["peedham","പീഠങ്ങൾ","Peedhams","കൊത്തുപണിയുള്ള മരപ്പീഠങ്ങൾ.","Carved wooden peedhams."],
["mini","മിനിയേച്ചർ","Miniatures","കൈകൊണ്ട് ഉണ്ടാക്കിയ തെയ്യം രൂപങ്ങൾ.","Handcrafted Theyyam figurines."],
["programs","കലാപരിപാടികൾ","Cultural Programmes","ഉത്സവത്തിനുള്ള കലാസംഘങ്ങൾ.","Performing troupes for festivals."],
["general","പൊതുവിഭാഗം","General","ലിസ്റ്റിൽ ഇല്ലാത്ത മറ്റു പരസ്യങ്ങൾ.","Other advertisements not listed above."]];
function srvLang(){var l="ml";try{l=localStorage.getItem("theyyam_lang")||"ml"}catch(e){}return l==="ml"?0:1}
