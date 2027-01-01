/* Club Basic: one financial ledger, durable sporting events, deterministic development. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r24-calendar.js'):root.MFWCalendar);if(n)module.exports=api;else root.MFWClub=api;})(globalThis,function(B){
'use strict';
// GSCM-03 calibrated recurring policy v1. Frozen factors, not live economic data.
// This table is immutable for all careers bearing globalEconomyVersion:1.
// Every historic operation and contract replays the original career's policy.
const GSCM_NATIONS=Object.freeze({
 "ROU":[1.0609798109576913,0.9991127938789373,1.1352281297582665],
 "ENG":[1.1700798817306013,1.0202667098347773,1.353506748686077],
 "ESP":[1.15173633346718,1.0141444901107866,1.3220169562383444],
 "ITA":[1.1570492529676393,1.0202667098347773,1.316016895920701],
 "GER":[1.1911765101108438,1.0370122167615543,1.3551492603198962],
 "FRA":[1.1550944374873195,1.021750774485209,1.305332043031868],
 "POR":[1.0931446070768582,1.0043378784178765,1.1975664049335417],
 "NED":[1.180669552435186,1.0518290748066228,1.269036143084008],
 "BEL":[1.14120694378992,1.0370122167615543,1.2138716672066183],
 "TUR":[1.0665508728832542,0.9936419719639411,1.1647367479451596],
 "CZE":[1.0761193396895945,1.0125646503000834,1.1301709963081108],
 "GRE":[1.039548572543783,0.9898442401951264,1.1127378301013273],
 "POL":[1.04957835374426,1.0026219060637405,1.0984638876445412],
 "DEN":[1.1402060211952074,1.0470728634184903,1.175872757525493],
 "NOR":[1.1751246910759714,1.069340479596821,1.187758594885938],
 "SUI":[1.1668174649984575,1.0630328108474965,1.1888149022678507],
 "AUT":[1.1215219631180404,1.0370122167615543,1.1625487042159206],
 "ISR":[1.0614096838029154,1.0125646503000834,1.0957398350508072],
 "SCO":[1.0969848247637002,1.0202667098347773,1.1564785510485134],
 "CRO":[1.05078607190049,1.0008805101017346,1.1063491538822927],
 "CYP":[1.0650578836450004,1.021750774485209,1.0759893772737101],
 "SRB":[0.9730912120511084,0.9662607012634457,1.034167664202364],
 "SWE":[1.1018518864373337,1.0343703407432787,1.122416229384863],
 "HUN":[1.0354902847030785,0.9991127938789373,1.077131081337876],
 "UKR":[0.9041874094042182,0.9254895596537936,0.9965691227740359],
 "SVN":[1.0385664534847787,1.0125646503000834,1.0448091939546518],
 "AZE":[0.9159154471573616,0.9450541631269433,0.9761080248823635],
 "BUL":[0.9940707282293599,0.9859147446683465,1.025866817042714],
 "SVK":[1.013985991868444,0.9973178100238254,1.0359815008817428],
 "KAZ":[0.9774528130531256,0.9838971474431363,0.9980838764368214],
 "MDA":[0.8492965979153243,0.9254895596537936,0.9064260030769722],
 "ARM":[0.8776579959250372,0.9389673023551957,0.9243043331016874],
 "IRL":[1.178044709459087,1.0981048607253046,1.0875412932295383],
 "BIH":[0.9010760001893297,0.9450541631269433,0.950335058596736],
 "LAT":[0.9624698274419898,0.9878966285496057,0.9594577017752077],
 "FIN":[1.0420633300785944,1.0246666901875592,1.0166890977168825],
 "FRO":[1.05419779795192,1.0470728634184903,0.9752675662687333],
 "KOS":[0.8263767806707469,0.9217908744265564,0.8795044378748256],
 "ISL":[1.076016879345075,1.04947220439392,1.0140887230205697],
 "MKD":[0.8841619538238517,0.9507860466674103,0.9102446424212729],
 "GEO":[0.9047090161535731,0.9535332363244073,0.9381311528520984],
 "BLR":[0.9212288591271189,0.9662607012634457,0.9378124717771179],
 "LTU":[0.9962391626008491,1.0093415336281193,0.9673030531031376],
 "ALB":[0.8838591079673612,0.9507860466674103,0.9097606915405259],
 "MLT":[1.0187332453605715,1.0316728383741605,0.9492489805412442],
 "LUX":[1.148224413811062,1.105,0.9915101676296592],
 "MNE":[0.9012496354570869,0.9686298608359183,0.8991698259868864],
 "WAL":[0.9839223716739327,1.0202667098347773,0.9153356177714187],
 "EST":[0.9696233823610497,1.0008805101017346,0.9396309890112782],
 "NIR":[1.0010836368750582,1.0202667098347773,0.9469631422820615],
 "GIB":[0.9364921802399646,1,0.8845079123961381],
 "AND":[0.9894743595023383,1.0383131165048158,0.8782215694672036],
 "SMR":[0.9901487146060666,1.0433901825310792,0.8663646003920935],
 "RUS":[1.0523674405614571,0.9954945564518463,1.1258037876291767],
 "BRA":[0.9698492695141726,0.9357738033247041,1.099847801897346],
 "ARG":[1.006783288730954,0.9588140551525894,1.1232396874610848],
 "URU":[0.9935786763443039,0.9732156416608718,1.0581790159759108],
 "COL":[0.9335077667353188,0.9357738033247041,1.0284712374678788],
 "CHI":[0.9909287751000124,0.9732156416608718,1.0526975374362597],
 "MEX":[0.9696017867981149,0.947961451750199,1.071426309926073],
 "USA":[1.1615566139366775,1.0518290748066228,1.2157630836973023],
 "CAN":[1.0675528563332073,1.0246666901875592,1.0726640097345463],
 "CRC":[0.9487139077983735,0.9613559489878516,0.9988622444585049],
 "HON":[0.8515207195015195,0.9125,0.9339523233422942],
 "MAR":[0.8857423012849402,0.9125,0.989850565427268],
 "EGY":[0.9113799984958664,0.9254895596537936,1.0093852020039142],
 "RSA":[0.8675715498955133,0.9125,0.9595451065142377],
 "NGA":[0.8636345537611375,0.9125,0.9531654339994786],
 "ALG":[0.8859617029352428,0.9217908744265564,0.9724192930861463],
 "JPN":[1.0668979661810194,1.0043378784178765,1.1334953492348996],
 "KOR":[1.0891477291131504,1.0187645826837546,1.1420609697610171],
 "CHN":[0.9432168958394892,0.9507860466674103,1.0132221384629712],
 "KSA":[1.1343137522595235,1.033028713502183,1.2094020476145333],
 "IRN":[0.9088975815475209,0.929044998978761,0.9976649005760483],
 "AUS":[1.0988775074896597,1.0343703407432787,1.115201370397659],
 "NZL":[1.0113659337794223,1.0109638842767876,0.992647617025652],
 "FIJ":[0.7970084653332388,0.9125,0.855276050242007],
 "SOL":[0.7827747100781877,0.9125,0.8368296165966237],
 "PNG":[0.78,0.9125,0.8214471395300611]
});
const GSCM_CENTRAL=Object.freeze({
 "ROU:1":1.1159098255070856,
 "ROU:2":1.0133919011432748,
 "ROU:3":0.952033250617397,
 "ROU:4":0.9092095514816524,
 "ENG:1":1.3030057845880658,
 "ENG:2":1.2002396420839352,
 "ENG:3":1.1259431548343461,
 "ENG:4":1.061434476618673,
 "ENG:5":1.005900918850398,
 "ENG:6":0.9593424815295211,
 "ESP:1":1.2760145339185809,
 "ESP:2":1.1661136603665914,
 "ESP:3":1.0952046866625584,
 "ESP:4":1.0339693150518232,
 "ITA:1":1.2708716250748866,
 "ITA:2":1.1598045095383365,
 "ITA:3":1.0979603202054848,
 "ITA:4":1.0356954221016614,
 "GER:1":1.304413651702768,
 "GER:2":1.188063109554273,
 "GER:3":1.1179841022269348,
 "GER:4":1.0529032413190076,
 "FRA:1":1.261713179741601,
 "FRA:2":1.13969642795056,
 "FRA:3":1.0800798479660758,
 "FRA:4":1.019818159549796,
 "POR:1":1.1693426328001786,
 "POR:2":1.0597664591813454,
 "POR:3":1.0151579419061325,
 "NED:1":1.2306024083577212,
 "NED:2":1.1172301650394165,
 "NED:3":1.065184693494541,
 "BEL:1":1.183318571891387,
 "BEL:2":1.0856792445012144,
 "TUR:1":1.1412029268101367,
 "TUR:2":1.0457147255815542,
 "CZE:1":1.1115751396926665,
 "CZE:2":1.0189579331577558,
 "GRE:1":1.0966324258011377,
 "GRE:2":1.0019047802083452,
 "POL:1":1.084397617981035,
 "POL:2":1.0056835551624557,
 "DEN:1":1.150748077878994,
 "DEN:2":1.050533180772375,
 "NOR:1":1.160935938473661,
 "NOR:2":1.0476556849011374,
 "SUI:1":1.1618413448010148,
 "SUI:2":1.061188801348323,
 "AUT:1":1.1393274607565034,
 "AUT:2":1.0404651188771405,
 "ISR:1":1.0820627157578349,
 "ISR:2":0.9962669780680806,
 "SCO:1":1.1341244723272972,
 "SCO:2":1.0290631887462065,
 "CRO:1":1.0911564176133937,
 "CRO:2":0.993370703282012,
 "CYP:1":1.0651337519488944,
 "CYP:2":0.9678252249697006,
 "SRB:1":1.029286569316312,
 "SRB:2":0.9327405582306489,
 "SWE:1":1.1049281966155968,
 "SWE:2":1.014055728655771,
 "HUN:1":1.0661123554324652,
 "HUN:2":0.9778097099085463,
 "UKR:1":0.9970592480920306,
 "UKR:2":0.9213622158859911,
 "SVN:1":1.0384078805325587,
 "SVN:2":0.9565640478277064,
 "AZE:1":0.979521164184883,
 "AZE:2":0.8988487255794522,
 "BUL:1":1.0221715574651833,
 "BUL:2":0.9277215733536981,
 "SVK:1":1.0308412864700651,
 "SVK:2":0.9475227179251842,
 "KAZ:1":0.9983576083744183,
 "KAZ:2":0.9205405573224293,
 "MDA:1":0.919793716923119,
 "MDA:2":0.85,
 "ARM:1":0.9351179998014463,
 "ARM:2":0.874243839783391,
 "IRL:1":1.075035394196747,
 "IRL:2":0.9890185849599771,
 "BIH:1":0.9574300502257737,
 "BIH:2":0.893253521423797,
 "LAT:1":0.9652494586644638,
 "LAT:2":0.8898555465711913,
 "FIN:1":1.014304940900185,
 "FIN:2":0.9418446017636428,
 "FRO:1":0.9788007710874858,
 "FRO:2":0.9020024111671352,
 "KOS:1":0.8967180896069933,
 "KOS:2":0.85,
 "ISL:1":1.0120760483033453,
 "ISL:2":0.9390355269965659,
 "MKD:1":0.923066836361091,
 "MKD:2":0.865978457980334,
 "GEO:1":0.9469695595875128,
 "GEO:2":0.8832505007747997,
 "BLR:1":0.9466964043803867,
 "BLR:2":0.8880863025059678,
 "LTU:1":0.971974045516975,
 "LTU:2":0.8997279998113654,
 "ALB:1":0.9226520213204507,
 "ALB:2":0.8665925215410483,
 "MLT:1":0.9564991261782092,
 "MLT:2":0.8913793236839087,
 "LUX:1":0.9927230008254222,
 "LUX:2":0.9145,
 "MNE:1":0.9135741365601883,
 "MNE:2":0.8594344683603901,
 "WAL:1":0.9274305295183588,
 "WAL:2":0.8745543060649664,
 "EST:1":0.9482551334382384,
 "EST:2":0.8789981668668914,
 "NIR:1":0.954539836241767,
 "NIR:2":0.8880055232028966,
 "GIB:1":0.9010067820538327,
 "AND:1":0.895618488114746,
 "AND:2":0.8830618977808417,
 "SMR:1":0.8854553717646515,
 "RUS:1":1.1078318179678657,
 "RUS:2":1.0076888841864617,
 "BRA:1":1.0855838301977252,
 "BRA:2":1.007816381007531,
 "BRA:3":0.9678240585622718,
 "BRA:4":0.9232312038620818,
 "ARG:1":1.1056340178237871,
 "ARG:2":1.023399745870313,
 "ARG:3":0.9800894935665485,
 "ARG:4":0.9328370722055133,
 "URU:1":1.0498677279793522,
 "URU:2":0.9660192758892686,
 "COL:1":1.0244039178296105,
 "COL:2":0.9514029472637137,
 "CHI:1":1.0451693178025083,
 "CHI:2":0.9653122756928054,
 "MEX:1":1.0612225513652054,
 "MEX:2":0.9907405663714268,
 "USA:1":1.1849397860262592,
 "USA:2":1.0909529742859096,
 "CAN:1":1.0622834369153253,
 "CRC:1":0.9990247809644328,
 "CRC:2":0.9344291832601442,
 "HON:1":0.9433877057219664,
 "HON:2":0.8903565591546505,
 "MAR:1":0.991300484651944,
 "MAR:2":0.9319436688298587,
 "EGY:1":1.0080444588604978,
 "EGY:2":0.9443970651510412,
 "RSA:1":0.9653243770122037,
 "RSA:2":0.9088942454833491,
 "NGA:1":0.9598560862852673,
 "NGA:2":0.8997412452502593,
 "ALG:1":0.9763593940738395,
 "ALG:2":0.908495412067625,
 "JPN:1":1.1144245850584853,
 "JPN:2":1.0328685629871222,
 "JPN:3":0.9866630346155272,
 "KOR:1":1.1217665455094432,
 "KOR:2":1.0380768626404513,
 "CHN:1":1.0113332615396895,
 "CHN:2":0.9382781598515054,
 "KSA:1":1.1794874693838855,
 "KSA:2":1.0646495088041967,
 "IRN:1":0.9979984862080413,
 "IRN:2":0.9287802932045878,
 "AUS:1":1.0987440317694221,
 "AUS:2":1.0163416421539597,
 "NZL:1":0.9936979574505588,
 "NZL:2":0.9212786837257264,
 "FIJ:1":0.8759509002074346,
 "FIJ:2":0.85,
 "SOL:1":0.8601396713685345,
 "PNG:1":0.85
});
for(const n of Object.values(GSCM_NATIONS))Object.freeze(n);
// BEGIN GENERATED PYRAMID_CENTRAL
const PYRAMID_CENTRAL=Object.freeze({
 "ROU:1":1.2685551214599833,"ROU:2":1.1271764590382412,"ROU:3":1.0360298194909898,"ROU:4":0.9613975614299977,"ROU:5":0.9003902194252942,
 "ENG:1":1.3030057845880658,"ENG:2":1.3030057845880658,"ENG:3":1.2501072287529893,"ENG:4":1.1473109779389463,"ENG:5":1.0584185919695237,
 "ESP:1":1.2930353124661382,"ESP:2":1.2930353124661382,"ESP:3":1.209248032359346,"ESP:4":1.1117285348979735,"ESP:5":1.0279657136493978,
 "ITA:1":1.3030057845880658,"ITA:2":1.3030057845880658,"ITA:3":1.2139178032178892,"ITA:4":1.1147587483636532,"ITA:5":1.0295876553704493,
 "GER:1":1.3302770387259595,"GER:2":1.3302770387259595,"GER:3":1.238984168984907,"GER:4":1.135340593659859,"GER:5":1.0463175931367688,
 "FRA:1":1.3054226898759116,"FRA:2":1.3022399821312862,"FRA:3":1.188465052113066,"FRA:4":1.0925603324040851,"FRA:5":1.0107840737404559,
 "POR:1":1.2770645448519704,"POR:2":1.2054328865486155,"POR:3":1.1040693689045955,"POR:4":1.0196182978440596,"POR:5":0.9487948656458172,
 "NED:1":1.3544073503993568,"NED:2":1.2869669084985582,"NED:3":1.1700099975703995,"NED:4":1.0722664991922244,"NED:5":0.9899314920104126,
 "BEL:1":1.3302770387259595,"BEL:2":1.244473049934073,"BEL:3":1.1337625612972988,"BEL:4":1.0415240561593262,"BEL:5":0.9641698268680989,
 "TUR:1":1.2596454971984183,"TUR:2":1.1865465630965026,"TUR:3":1.0882427654784734,"TUR:4":1.006340901858111,"TUR:5":0.9376553184524431,
 "CZE:1":1.2623908621266922,"CZE:2":1.1499780411706548,"CZE:3":1.0535077314863839,"CZE:4":0.9742190083543156,"CZE:5":0.9090390165462706,
 "GRE:1":1.2423286317878597,"GRE:2":1.1246915724130564,"GRE:3":1.0342666535223024,"GRE:4":0.9599466230213773,"GRE:5":0.898851188666164,
 "POL:1":1.2257762386451916,"POL:2":1.1335732808567598,"POL:3":1.0397485120844274,"POL:4":0.9626341528741477,"POL:5":0.899241616040927,
 "DEN:1":1.3149916127271648,"DEN:2":1.1926283739635086,"DEN:3":1.0869762038760564,"DEN:4":1.0001409310363343,"DEN:5":0.9287572317060407,
 "NOR:1":1.330064645066483,"NOR:2":1.1895530605483278,"NOR:3":1.082166666508674,"NOR:4":0.9945809782236652,"NOR:5":0.9234086216618018,
 "SUI:1":1.3310691921502218,"SUI:2":1.2107715679965545,"SUI:3":1.1008728143832496,"SUI:4":1.0105472844215122,"SUI:5":0.9362943885442897,
 "AUT:1":1.299409552398589,"AUT:2":1.1801466345644493,"AUT:3":1.0771713765747855,"AUT:4":0.9925362515615299,"AUT:5":0.9229612030915451,
 "ISR:1":1.2225003108331642,"ISR:2":1.1190016264740728,"ISR:3":1.0261546148061127,"ISR:4":0.9504274289287133,"ISR:5":0.8888913220575263,
 "SCO:1":1.2935102178519942,"SCO:2":1.1632145054744947,"SCO:3":1.0646948507481642,"SCO:4":0.9837217756929627,"SCO:5":0.9171571475808518,
 "CRO:1":1.2352946481323075,"CRO:2":1.1111825811488558,"CRO:3":1.0213276910250901,"CRO:4":0.9480409169635853,"CRO:5":0.8884878950383476,
 "CYP:1":1.1987600486228485,"CYP:2":1.082703551304379,"CYP:3":1.0037299765615604,"CYP:4":0.9374347074480911,"CYP:5":0.8835129896871369,
 "SRB:1":1.1508031278631679,"SRB:2":1.0306599303501152,"SRB:3":0.9634744936444851,"SRB:4":0.9070749116145388,"SRB:5":0.8612019196993935,
 "SWE:1":1.2530605015324328,"SWE:2":1.1440357811824236,"SWE:3":1.0456046807365542,"SWE:4":0.9653230420960128,"SWE:5":0.900085975143908,
 "HUN:1":1.1999774235863272,"HUN:2":1.0935489041434754,"HUN:3":1.0079153180523104,"HUN:4":0.9375212399685262,"HUN:5":0.8807005378664716,
 "UKR:1":1.1057397121958965,"UKR:2":1.012703131594734,"UKR:3":0.9451285272334539,"UKR:4":0.8895796217978618,"UKR:5":0.85,
 "SVN:1":1.1631086674740865,"SVN:2":1.0687724494410418,"SVN:3":0.9917503462612224,"SVN:4":0.9270932622350767,"SVN:5":0.8745039736972045,
 "AZE:1":1.081893226378885,"AZE:2":0.9860350937026483,"AZE:3":0.9292205557101119,"AZE:4":0.8812121192770814,"AZE:5":0.85,
 "BUL:1":1.140528808162056,"BUL:2":1.026749406260663,"BUL:3":0.962066905864958,"BUL:4":0.9074100201751614,"BUL:5":0.8625057568288886,
 "SVK:1":1.1517634023619974,"SVK:2":1.054823922692928,"SVK:3":0.9810408106942736,"SVK:4":0.919102734801048,"SVK:5":0.8687249704200821,
 "KAZ:1":1.1076084269664126,"KAZ:2":1.0189798971713784,"KAZ:3":0.954685897832532,"KAZ:4":0.9003572965739985,"KAZ:5":0.8574086552231928,
 "MDA:1":1.0002467821745404,"MDA:2":0.9166773451603352,"MDA:3":0.8790058685413137,"MDA:4":0.85,"MDA:5":0.85,
 "ARM:1":1.0217572339505383,"ARM:2":0.9558901380170131,"ARM:3":0.905746381577414,"ARM:4":0.8630785026854085,"ARM:5":0.85,
 "IRL:1":1.2132331474927458,"IRL:2":1.1216029007521218,"IRL:3":1.0353174866962465,"IRL:4":0.9624060812326769,"IRL:5":0.9112494343419293,
 "BIH:1":1.0522911090020406,"BIH:2":0.9803570914781927,"BIH:3":0.9235425534856564,"BIH:4":0.8755341170526258,"BIH:5":0.85,
 "LAT:1":1.0629919112906236,"LAT:2":0.9801872332970234,"LAT:3":0.9273656062120875,"LAT:4":0.8838078134839216,"LAT:5":0.8592941248876712,
 "FIN:1":1.1291213542169722,"FIN:2":1.0525080338173427,"FIN:3":0.9803636021692435,"FIN:4":0.9194013646301493,"FIN:5":0.8766285825169922,
 "FRO:1":1.0815367815485932,"FRO:2":1.0024802793730403,"FRO:3":0.948183045354025,"FRO:4":0.9008314945717927,"FRO:5":0.8871914927544311,
 "KOS:1":0.9692072424630713,"KOS:2":0.9210042921057916,"KOS:3":0.8785166346358961,"KOS:4":0.85,"KOS:5":0.85,
 "ISL:1":1.1260421721893403,"ISL:2":1.0501476693533212,"ISL:3":0.9808282800720505,"ISL:4":0.9218436423677777,"ISL:5":0.8883226106428479,
 "MKD:1":1.005265306417431,"MKD:2":0.9459890604696268,"MKD:3":0.8989687381372732,"MKD:4":0.8601948198164512,"MKD:5":0.85,
 "GEO:1":1.037976005367378,"GEO:2":0.9687887560383238,"GEO:3":0.91611741035484,"GEO:4":0.871298777721903,"GEO:5":0.85,
 "BLR:1":1.0372960487922578,"BLR:2":0.9772106450396323,"BLR:3":0.922330734937977,"BLR:4":0.875632810329114,"BLR:5":0.85,
 "LTU:1":1.0721944583816647,"LTU:2":0.9953158504046442,"LTU:3":0.9391418525553378,"LTU:4":0.8928196264130397,"LTU:5":0.8694038658532562,
 "ALB:1":1.0046976351196562,"ALB:2":0.9458801750527328,"ALB:3":0.898859852720379,"ALB:4":0.860085934399557,"ALB:5":0.85,
 "MLT:1":1.0501030396029998,"MLT:2":0.9875579079148773,"MLT:3":0.9353665311345859,"MLT:4":0.8898514570676251,"MLT:5":0.8799314809478185,
 "LUX:1":1.0995896509070904,"LUX:2":1.0199593892739014,"LUX:3":0.9646535993511524,"LUX:4":0.9164687265858389,"LUX:5":0.9145,
 "MNE:1":0.9922746173453879,"MNE:2":0.9400604050617929,"MNE:3":0.8964897617035228,"MNE:4":0.8584926598461586,"MNE:5":0.8502112201083614,
 "WAL:1":1.0103892200015483,"WAL:2":0.9427689115302941,"WAL:3":0.9034469862784076,"WAL:4":0.8745543060649664,"WAL:5":0.8745543060649664,
 "EST:1":1.0397353036201613,"EST:2":0.9677876363884665,"EST:3":0.9198069181754822,"EST:4":0.8779638767005806,"EST:5":0.8654150976193891,
 "NIR:1":1.0483358726619711,"NIR:2":0.980632255583834,"NIR:3":0.9300005956404525,"NIR:4":0.885845719976655,"NIR:5":0.8745543060649664,
 "GIB:1":0.9750762861778226,"GIB:2":0.9039004026864643,"GIB:3":0.8744876487551767,"GIB:4":0.865,"GIB:5":0.865,
 "AND:1":0.9677024459996266,"AND:2":0.9113805980398676,"AND:3":0.8830618977808417,"AND:4":0.8830618977808417,"AND:5":0.8830618977808417,
 "SMR:1":0.9334371582208278,"SMR:2":0.8855282528341654,"SMR:3":0.8854553717646515,"SMR:4":0.8854553717646515,"SMR:5":0.8854553717646515,
 "RUS:1":1.2570865005225098,"RUS:2":1.1328537634576943,"RUS:3":1.0409254223258346,"RUS:4":0.9653697325820217,"RUS:5":0.9032585136846003,
 "BRA:1":1.1654030511288038,"BRA:2":1.1299090375794014,"BRA:3":1.045303386573168,"BRA:4":0.9743863181557763,"BRA:5":0.91439504566546,
 "ARG:1":1.2029257469627885,"ARG:2":1.1506492413894347,"ARG:3":1.0607654071765262,"ARG:4":0.9856474826871374,"ARG:5":0.9223713062156638,
 "URU:1":1.1782385598250493,"URU:2":1.0759146205068402,"URU:3":0.9931442609924301,"URU:4":0.9256357188489048,"URU:5":0.8707781031072134,
 "COL:1":1.143944348674793,"COL:2":1.0548011233046823,"COL:3":0.9787631331598394,"COL:4":0.9162676859300648,"COL:5":0.8648927541923972,
 "CHI:1":1.171629584307181,"CHI:2":1.0746469484273697,"CHI:3":0.9918765889129599,"CHI:4":0.9243680467694346,"CHI:5":0.8695104310277431,
 "MEX:1":1.185251507136038,"MEX:2":1.1059264663526862,"MEX:3":1.0221790899750367,"MEX:4":0.9526279513097673,"MEX:5":0.8945700826359618,
 "USA:1":1.3544073503993568,"USA:2":1.2468726458991006,"USA:3":1.1339314228998056,"USA:4":1.0401351632244342,"USA:5":0.961838660380173,
 "CAN:1":1.195378375183584,"CAN:2":1.0938134711679297,"CAN:3":1.010419034245598,"CAN:4":0.9406400155963002,"CAN:5":0.8844764152200361,
 "CRC:1":1.108321656904955,"CRC:2":1.0351296864836113,"CRC:3":0.9625310748804476,"CRC:4":0.9019653823275322,"CRC:5":0.8531751551849468,
 "HON:1":1.0330742649937505,"HON:2":0.9732294959033029,"HON:3":0.9148014576884476,"HON:4":0.8659126910188747,"HON:5":0.85,
 "MAR:1":1.0986425465902767,"MAR:2":1.024151269399873,"MAR:3":0.9543059155542577,"MAR:4":0.8969001816942651,"MAR:5":0.85,
 "EGY:1":1.1209180706487052,"EGY:2":1.040680523811953,"EGY:3":0.9673789399079837,"EGY:4":0.9071325386024894,"EGY:5":0.8576064548362583,
 "RSA:1":1.063094436492273,"RSA:2":0.9934486248307395,"RSA:3":0.929060218725159,"RSA:4":0.8761304899355543,"RSA:5":0.85,
 "NGA:1":1.0556111213049104,"NGA:2":0.9847224096340298,"NGA:3":0.9235154996399189,"NGA:4":0.872453381357539,"NGA:5":0.85,
 "ALG:1":1.0777452293591383,"ALG:2":0.9966311660625742,"ALG:3":0.9332579104883001,"ALG:4":0.8803885094290991,"ALG:5":0.85,
 "JPN:1":1.267136962215249,"JPN:2":1.1667263682719864,"JPN:3":1.0689039342137834,"JPN:4":0.987933587359761,"JPN:5":0.9206713585404374,
 "KOR:1":1.277184380483818,"KOR:2":1.1708416779682338,"KOR:3":1.070879076946437,"KOR:4":0.9884232796912533,"KOR:5":0.9202755981342724,
 "CHN:1":1.1253865606123792,"CHN:2":1.0380389806994135,"CHN:3":0.9642594221328867,"CHN:4":0.9036098073755403,"CHN:5":0.8546546425869641,
 "KSA:1":1.3237896191321261,"KSA:2":1.2126674747571846,"KSA:3":1.1069243314153994,"KSA:4":1.019397793395249,"KSA:5":0.9466893234823263,
 "IRN:1":1.1071766953946982,"IRN:2":1.0234477044616594,"IRN:3":0.951988740509649,"IRN:4":0.8937059142927699,"IRN:5":0.85,
 "AUS:1":1.2453104306982756,"AUS:2":1.1425492348358959,"AUS:3":1.0441181343900265,"AUS:4":0.9638364957494852,"AUS:5":0.8985994287973803,
 "NZL:1":1.1019234702830838,"NZL:2":1.0196455011135053,"NZL:3":0.9570083620699383,"NZL:4":0.9037097252581567,"NZL:5":0.8701686883019141,
 "FIJ:1":0.9407874982334853,"FIJ:2":0.8977713456089771,"FIJ:3":0.8618761101419042,"FIJ:4":0.85,"FIJ:5":0.85,
 "SOL:1":0.9187006413445777,"SOL:2":0.8765609092932922,"SOL:3":0.85,"SOL:4":0.85,"SOL:5":0.85,
 "PNG:1":0.901106401638484,"PNG:2":0.862632581831827,"PNG:3":0.85,"PNG:4":0.85,"PNG:5":0.85
});
// END GENERATED PYRAMID_CENTRAL
const ECON=(()=>{
 const active=s=>s?.globalEconomyVersion===1;
 const scale=(amount,s,index)=>{
  if(!active(s))return amount;
  const n=GSCM_NATIONS[s.country];
  if(!Object.hasOwn(GSCM_NATIONS,s.country)||!Number.isFinite(amount)||amount<0)throw Error('gscmAmount');
  return Math.round(amount*n[index]);
 };
 const central=(amount,s,tier)=>{
  if(!active(s))return amount;
  const key=s.country+':'+tier, factors=s.pyramidVersion===1?PYRAMID_CENTRAL:GSCM_CENTRAL;
  if(!Object.hasOwn(factors,key)||!Number.isFinite(amount)||amount<0)throw Error('gscmTier');
  return Math.round(amount*factors[key]);
 };
 return Object.freeze({active,central,commercial:(amount,s)=>scale(amount,s,0),cost:(amount,s)=>scale(amount,s,1),transfer:(amount,s)=>scale(amount,s,2)});
})();
const VERSION=1,PERIOD=30;
const spendable=s=>Math.max(0,s.finance.balance);
const specs=Object.freeze({stadium:{initial:1,max:5,cost:4000},academy:{initial:1,max:5,cost:3000},training:{initial:1,max:5,cost:2500},medical:{initial:1,max:5,cost:2200},coach:{initial:0,max:3,cost:2000},physio:{initial:0,max:3,cost:1800},scout:{initial:0,max:3,cost:1800},services:{initial:0,max:1,cost:900}});
// Rule of 3: keep historical physical levels for exact replay. New current-career
// decisions target 1, 3 or 5; old 2/4 retain their precise assets and benefits.
const threeFacility=k=>['stadium','academy','training','medical'].includes(k);
const visibleLevel=(k,n)=>threeFacility(k)?(n===1?1:n===5?3:2):n;
const ruleOf3Boundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
const ruleOf3Edition=s=>!!s.clubBasic?.events.some(e=>e.ruleOf3===1);
const tierDecision=(s,k)=>threeFacility(k)&&ruleOf3Boundary(s);
const nextLevel=(k,n,three)=>three?(n===1?3:n<5?5:null):n<specs[k].max?n+1:null;
const lowerLevel=(k,n,three)=>three?(n===5?3:n>1?1:null):n>specs[k].initial?n-1:null;
const rangeSum=(start,end,fn)=>{let sum=0;for(let n=start;n<end;n++)sum+=fn(n);return sum;};
// Extra recurring maintenance per completed upgrade, in integer EUR per 30 sporting days.
const upkeepRates=Object.freeze({stadium:35,academy:20,training:20,medical:20,coach:25,physio:25,scout:25,services:15});
const upkeepRate=(k,s)=>ECON.cost(upkeepRates[k],s);
// Only completion/instant upgrade events change the charge. Strictly before a due day:
// completing on a day already settled must not retroactively change that bill.
function upkeepSchedule(s){const steps=[],specialists=[],levels=initialLevels();let total=0;for(const e of s.clubBasic?.events||[]){if(e.kind==='staff-contract'){specialists.push(e);continue;}if(!['investment','completion','downsizing'].includes(e.kind))continue;total+=e.seats?Math.sign(e.seats)*standUpkeep(s):(e.level-(levels[e.target]??0))*upkeepRate(e.target,s);levels[e.target]=e.level;steps.push([e.day,total]);}return day=>{const wage=specialists.reduce((n,e)=>n+(e.day<day&&day<=e.endDay?e.wage:0),0);for(let i=steps.length-1;i>=0;i--)if(steps[i][0]<day)return steps[i][1]+wage;return wage;};}
const sponsors=Object.freeze({local:{period:400,win:0,perReputation:3},performance:{period:200,win:250,perReputation:2}});
// Frozen commercial v1 terms; only current unified careers can sign attendance.
const attendanceReceipt=(attendance,s)=>ECON.commercial(Math.floor(Math.min(500,attendance)/4),s);
const attendanceEdition=s=>!!s.clubBasic?.events.some(e=>e.kind==='sponsor'&&e.plan==='attendance');
const attendanceBoundary=s=>ruleOf3Boundary(s);
const allowedSponsor=(s,plan)=>Object.hasOwn(sponsors,plan)||plan==='attendance'&&attendanceBoundary(s);
const sponsorPlans=s=>attendanceBoundary(s)?['local','attendance','performance']:Object.keys(sponsors);
const rawOffer=(plan,reputation,s)=>plan==='attendance'?{plan,period:200+reputation,win:0,attendanceCap:125}:s?.basicEdition?{plan,period:(plan==='local'?250:125)+reputation,win:plan==='local'?0:125}:{plan,period:sponsors[plan].period+sponsors[plan].perReputation*reputation,win:sponsors[plan].win};
const offer=(plan,reputation,s)=>{const o=rawOffer(plan,reputation,s),scale=x=>ECON.commercial(x,s);return {...o,period:scale(o.period),win:scale(o.win),...(o.attendanceCap!==undefined?{attendanceCap:scale(o.attendanceCap)}:{})};};
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('clubState');};
const yr=d=>Math.floor((d-1)/B.SEASON_DAYS)+1;
const initialLevels=()=>Object.fromEntries(Object.entries(specs).filter(([k])=>k!=='services').map(([k,v])=>[k,v.initial]));
// ECON-03. Extra seats are physical works, independent of facility tiers.
const BLOCK=4000,MAX_SEATS=100000;
const capacity=(l,extra=0)=>500*2**(l.stadium-1)+extra;
const stadiumPolicy=s=>ECON.active(s)&&ruleOf3Boundary(s);
const standCost=s=>ECON.cost(60000,s),standUpkeep=s=>ECON.cost(400,s);
function startStadium(s){
 const c=s.clubBasic;
 if(c.stadiumStart===undefined)c.stadiumStart=c.events.length+1;
}
function leagueTicket(s,tier){
 return stadiumPolicy(s)?2+.5*Math.max(0,4-tier):ticketPrice(s);
}
// ECON-04: aggregate prices for single tickets and discounted admissions.
// Keep the first 500 at face value. Extra sales have progressively lower
// marginal yield, tending to 10% of face value. Round only the final gate.
function ticketRevenue(s,attendance,rate){
 const extra=Math.max(0,attendance-500);
 const paid=extra?500+extra*(.1+.9*4500/(4500+extra)):attendance;
 return ECON.commercial(paid*rate,s);
}
// DEV-04 · Block bookings occupy real seats. Apply the discount to the
// blended gate so that discounted stands cannot be resold at a premium.
const partnerRates=[0,2,5];
// DEV-05 · Passes are a subset of paying supporters. Visiting groups only
// occupy remaining seats. Free school seats never enter the ticket curve.
const passRates=[0,10,20],outreachPlans=['off','bus','school'];
function validCommunity(x,previous){
 return passRates.includes(x.passes)&&outreachPlans.includes(x.outreach)&&
  (x.passes!==(previous?.passes??0)||x.outreach!==(previous?.outreach??'off'));
}
function partnerGate(s,demand,seats,rate,percent=0,community){
 if(!partnerRates.includes(percent))throw Error('clubInvestment');
 const partners=Math.min(100,Math.floor(seats*percent/100));
 const available=seats-partners,regular=Math.min(available,demand);
 const {passes=0,outreach='off',loyalty=0}=community||{};
 const subscribers=Math.floor(regular*passes/100);
 const returning=Math.min(available-regular,Math.floor(regular*loyalty/2000));
 const spare=available-regular-returning;
 const bus=outreach==='bus'?Math.min(spare,50,Math.floor(regular/10)):0;
 const school=outreach==='school'?Math.min(spare,30,Math.floor(regular/12)):0;
 const publicSeats=regular+returning+bus+school,attendance=publicSeats+partners;
 const paying=attendance-school,full=ticketRevenue(s,paying,rate);
 const discount=paying?Math.round(full*(5*(partners+bus)+2*subscribers)/(10*paying)):0;
 const result={attendance,partners,publicSeats,income:full-discount};
 if(!community)return result;
 const gain=(subscribers?passes/10:0)+(bus?1:school?3:0);
 const nextLoyalty=clamp(loyalty+(gain||-2),0,100);
 return {...result,subscribers,returning,bus,school,nextLoyalty};
}
function communityReport(s,v){
 if(!stadiumPolicy(s)||!v?.advanced||v.ticketBase===undefined)return null;
 const {supporters,reputation}=v;
 const abroad=s.clubBasic.events.filter(e=>e.kind==='match'&&e.competition==='international').length;
 const international=Math.floor(supporters*Math.min(25,abroad+Math.floor(reputation/10))/100);
 const national=Math.floor(supporters*Math.min(45,(5-s.tier)*5+Math.floor(reputation/4))/100);
 const current=v.community||{passes:0,outreach:'off',loyalty:0};
 const options=passRates.flatMap(passes=>outreachPlans.map(outreach=>{
  const gate=partnerGate(s,supporters,v.capacity,v.ticketBase,v.partnerRate,{...current,passes,outreach});
  return {passes,outreach,...gate,services:v.services?.level?serviceReceipt(gate.attendance,s):0};
 }));
 return {local:supporters-national-international,national,international,current,options};
}
// A full reference season at today's demand. This is not a second ledger.
function stadiumTerms(s,v){
 if(!stadiumPolicy(s)||!v?.commercial||!v.services)return null;
 const x=v.investments.find(row=>row.target==='stadium');
 const end=yr(v.advanced.day)*B.SEASON_DAYS;
 const dues=Math.floor(end/PERIOD)-Math.floor((end-B.SEASON_DAYS)/PERIOD);
 const upkeep=(v.levels.stadium-1)*upkeepRate('stadium',s)+(v.capacity-capacity(v.levels))/BLOCK*standUpkeep(s);
 const services=!!v.services.level,percent=v.partnerRate??0,home=s.teams.length-1;
 function estimate(seats,rate,enabled){
  const gate=partnerGate(s,v.supporters,seats,v.ticketBase,rate,v.community);
  const receipts=enabled?serviceReceipt(gate.attendance,s):0;
  const maintenance=upkeep+(seats!==v.capacity?x.extraUpkeep:0)+(enabled?v.services.upkeep:0);
  const gross=receipts+gate.income;
  return {...gate,percent:rate,seats,receipts,maintenance,gross,net:home*gross-dues*maintenance};
 }
 const options=partnerRates.map(rate=>estimate(v.capacity,rate,services));
 return {dues,home,options,current:options.find(o=>o.percent===percent),
  expanded:v.nextCapacity===null?null:estimate(v.nextCapacity,percent,services),
  serviceChange:estimate(v.capacity,percent,!services)};
}
function returnEstimate(s,projection,investment,day){
 const year=yr(day),end=year*B.SEASON_DAYS;
 const dues=Math.floor(end/PERIOD)-Math.floor((end-B.SEASON_DAYS)/PERIOD);
 const annualNet=projection.leagueGain*(s.teams.length-1)-dues*investment.extraUpkeep;
 return {...projection,annualNet,paybackSeasons:annualNet>0?Math.ceil(investment.cost*10/annualNet)/10:null};
}
const ticketPrice=s=>s.basicEdition?2:s.balanceVersion===1?3:4;
// Shared commercial baseline: user starts here; AI accounts use a conservative
// season-level projection at initial facilities rather than invented staff/events.
const initialSupporters=tier=>250+50*Math.max(0,4-tier);
const initialReputation=tier=>10+2*Math.max(0,4-tier);
// A modest kiosk serves at most 500 spectators; receipts are net of variable costs.
const serviceReceipt=(attendance,s)=>ECON.commercial(Math.floor(Math.min(500,attendance)/4),s);
const servicesEdition=s=>!!s.clubBasic?.events.some(e=>e.kind==='project'&&e.target==='services');
const servicesBoundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
const gateReceipt=(fans,seats,ticket,cup=false)=>Math.min(seats,Math.max(1,Math.floor(fans*(cup?1.25:1))))*ticket;
const matchAttendance=(fans,seats,cup,boost=0)=>gateReceipt(fans*(100+boost)/100,seats,1,cup);
const commercialBaseline=(s,tier)=>({gate:ECON.commercial(gateReceipt(initialSupporters(tier),capacity(initialLevels()),ticketPrice(s)),s),sponsor:offer('local',initialReputation(tier),s).period});
// Snapshot estimate only: current demand held constant, no sporting forecast or recurring cost claim.
function stadiumProjection(seats,fans,ticket,cost,nextSeats=seats*2,s,percent=0,community){
 const receipt=(demand,n)=>stadiumPolicy(s)?partnerGate(s,demand,n,ticket,percent,community).income:ECON.commercial(Math.min(n,demand)*ticket,s);
 const gain=demand=>receipt(demand,nextSeats)-receipt(demand,seats);const leagueGain=gain(fans),cupGain=gain(Math.floor(fans*1.25));return {leagueGain,cupGain,leagueMatches:leagueGain>0?Math.ceil(cost/leagueGain):null};}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const price=(k,l,s)=>ECON.cost(specs[k].cost*2**(l[k]-specs[k].initial),s);
const leagueReady=s=>s.phase==='ready'&&!s.world?.current;
// Post-match decisions are dated after settlement. Never alter a live fixture.
function mutable(s){
 if(leagueReady(s))return true;
 if(s.globalEconomyVersion!==1)return false;
 const c=s.world?.current;
 if(c?!['ready','report','complete'].includes(c.status):!['report','complete'].includes(s.phase))return false;
 return B.clock(s).day>=(s.clubBasic?.events.at(-1)?.day??0);
}
const sponsorMutable=s=>leagueReady(s)||s.phase==='ready'&&s.round===0&&s.world?.current?.kind==='national-super'&&s.world.current.status==='ready';
// R25.9: one prepaid infrastructure project and one staff assignment at a time.
// Completion is explicit on a safe management day; no backdating of sporting effects.
const staffTargets=['coach','physio','scout'], priorities=['balanced','youth','senior'];
const group=k=>staffTargets.includes(k)?'staff':'facility';
const projectDays=(k,l)=>group(k)==='staff'?14+7*l[k]:21+7*l[k];
const advancedMedical=(k,to,s)=>k==='medical'&&to===5&&B.medicalPolicy(s);
// Appointed managers share the club price table and recurring costs.
function campusLevels(s,id,through=Infinity,eventsByClub){
 const events=eventsByClub?eventsByClub.get(id)??[]:s.marketBasic?.campusEvents??[];
 const levels={coach:0,training:1};
 for(const e of events)
  if(e.club===id&&e.day<=through&&e.target!=='academy')levels[e.target]=e.to;
 return levels;
}
function campusQuote(s,target,from){
 if(!['coach','academy','training'].includes(target))throw Error('command');
 const to=nextLevel(target,from,target!=='coach');
 return {target,from,to,cost:to?upgradeCost(target,from,to,s):0,
  upkeep:to?(to-from)*upkeepRate(target,s):0};
}
function campusUpkeep(s,id,through,eventsByClub){
 const {coach,training}=campusLevels(s,id,through,eventsByClub);
 return coach*upkeepRate('coach',s)+(training-1)*upkeepRate('training',s);
}
function upgradeCost(k,n,to,s,current=true){
 const cost=rangeSum(n,to,i=>price(k,{[k]:i},s));
 // Previous purchases keep the exact local price, even while work is pending.
 return current&&advancedMedical(k,to,s)?Math.round(cost*5/8):cost;
}
const upgradeDays=(k,n,to)=>rangeSum(n,to,i=>projectDays(k,{[k]:i}));
const advancedBoundary=s=>!!(s.basicEdition&&s.clubBasic&&s.finance&&!s.clubAdvanced&&leagueReady(s));
function enableAdvanced(s){if(!advancedBoundary(s))throw Error('clubBoundary');s.clubAdvanced={version:1,openingDay:B.clock(s).day,firstEvent:s.clubBasic.events.length};}
const priority=s=>s.clubAdvanced?(s.clubBasic.events.findLast(e=>e.kind==='staff-focus'||e.kind==='downsizing'&&e.target==='coach'&&e.level===0)?.priority??'balanced'):'balanced';
const specialist=(s,day=B.clock(s).day)=>s.worldEvolution?s.clubBasic.events.findLast(e=>e.kind==='staff-contract'&&!B.medicalContract(e)&&e.day<=day&&day<=e.endDay):undefined;
function staffCandidates(s,day=B.clock(s).day){return ['balanced','youth','senior'].map((focus,i)=>{const id=`coach:${yr(day)}:${i+1}`,skill=i===0?1:2;return {id,name:staffName(s,id,{id:yr(day)*10+i}),focus,skill,fee:ECON.cost([600,900,900][i],s),wage:ECON.cost([20,35,35][i],s),endDay:yr(day)*B.SEASON_DAYS};});}
// The shared contract event and ledger remain authoritative. Do not reinterpret
// historical coach contracts. Medical candidates are offered only in current careers.
const medicalBoundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.worldEvolution&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
function medicalCandidates(s,day=B.clock(s).day){return [1,2].map((skill,i)=>{const id=`physio:${yr(day)}:${i+1}`;return {id,name:staffName(s,id,{id:yr(day)*10+i}),focus:i?'rehab':'recovery',skill,fee:ECON.cost([450,750][i],s),wage:ECON.cost([15,30][i],s),endDay:yr(day)*B.SEASON_DAYS};});}
const coachRate=(s,p,day=B.clock(s).day)=>{const level=s.clubBasic?.levels.coach||0,focus=priority(s),base=!level||focus==='balanced'?level:level+((focus==='youth')===(p.age<=23)?1:-1),c=specialist(s,day);return base+(level&&c&&(c.focus==='balanced'||(c.focus==='youth')===(p.age<=23))?c.skill:0);};
const academyCost=(level,s)=>price('academy',{academy:level},s),academyUpkeep=(level,s)=>(level-1)*upkeepRate('academy',s);
const boundary=s=>!!s.competitionBasic&&!s.clubBasic&&leagueReady(s)&&s.round===0;
function enable(s){if(!boundary(s))throw Error('clubBoundary');s.clubBasic={version:VERSION,openingSeason:B.clock(s).season,openingDay:B.clock(s).day,openingTier:s.tier,levels:initialLevels(),events:[]};}
// All event-derived money is reconciled against the shared finance ledger. No separate club account.
// ECON-01. Use the archived division when replaying a completed year.
// A benchmark slows growth above local demand, it never limits seating.
function fanBenchmark(country,tier){
 const market=GSCM_NATIONS[country][0];
 return Math.round(([0,20000,7000,2500,1000,600][tier]||400)*(market < .95 ? .75 : market > 1.10 ? 1.25 : 1));
}
function fanProfile(country,tier,fans,reputation){
 const benchmark=fanBenchmark(country,tier);
 // Stable across promotion. Reach is relative to the national top flight.
 const reach=Math.min(1,Math.sqrt(fans/fanBenchmark(country,1)));
 return {fanBenchmark:benchmark,popularity:Math.round(60*reach+.4*reputation)};
}
function fanResult(fans,reputation,opening,benchmark,e,title=false,international=0){
 const reach=Math.min(1,benchmark/fans);
 let rate,rep;
 if(e.kind==='match'){
  const abroad=e.competition==='international',cup=e.competition!=='league';
  const win=e.gf>e.ga,loss=e.gf<e.ga;
  rate=win ? (abroad ? .02 : cup ? .01 : .008) : loss ? -.004 : 0;
  rep=win?(abroad?3:cup?2:1):loss?-1:0;
 }else{
  const domestic=e.trophies-international-Number(title);
  rate=(e.promotion>0 ? .30 : e.promotion<0 ? -.15 : 0)+(title ? .15 : 0)+domestic*.10+international*.30;
  rep=e.promotion*5+e.trophies*4+international*4;
 }
 const delta=Math.round(fans*rate*(rate>0?reach:1));
 return {fans:clamp(fans+delta,Math.max(50,Math.ceil(opening*.75)),Math.min(100000,Math.floor(opening*1.65))),reputation:clamp(reputation+rep,0,100)};
}
// ECON-02 starts at the next signing or sporting result. Older contracts
// retain their rules even after the first result under the new policy.
function startCommercial(s){
 const c=s.clubBasic;
 if(ECON.active(s)&&ruleOf3Boundary(s)&&c.commercialStart===undefined)c.commercialStart=c.events.length+1;
}
function sportingReputation(previous,earned,tier,e){
 const target=[0,90,64,43,26,18][tier]||14;
 if(e.kind==='season'){
  // Keep honours, but gradually unwind excess domestic reputation.
  return Math.max(0,earned-Math.round(Math.max(0,previous-target)*.4));
 }
 if(e.competition==='international'||earned<=previous)return earned;
 return previous>=target?previous:Math.min(target,earned);
}
function sponsorTerms(s,year,plan,fans,reputation){
 const archive=s.journey?.history[year-1],tier=archive?.tier??s.tier;
 const home=(archive?.clubs??s.teams.length)-1;
 const {popularity,fanBenchmark:benchmark}=fanProfile(s.country,tier,fans,reputation);
 const basic=ECON.commercial(250+reputation+Math.round(Math.max(0,popularity-10)*.6),s);
 const annual=basic*Math.floor(B.SEASON_DAYS/PERIOD);
 if(plan==='attendance')return {plan,period:Math.round(basic*.85),win:0,attendanceCap:Math.round(annual*.38/home),attendanceTarget:Math.max(500,Math.round(benchmark/2))};
 if(plan==='performance')return {plan,period:Math.round(basic*.65),win:Math.round(annual*.56/home)};
 return {plan,period:basic,win:0};
}
function homeBonus(x,attendance,s){
 return x?.attendanceTarget?Math.round(x.attendanceCap*Math.min(1,attendance/x.attendanceTarget)):attendanceReceipt(attendance,s);
}
// DEV-07 v1 · One financing event immediately before its prepaid project.
// Rates and amounts come from validated project costs and signed fixed fees.
function schedule(source,day,amount,project){
 const start=Math.floor(day/PERIOD),count=source==='credit'?12:Math.floor(yr(day)*B.SEASON_DAYS/PERIOD)-start;
 const interest=source==='credit'?Math.ceil(amount*8/100):0;
 return {source,day,amount,project,interest,total:amount+interest,count,first:(start+1)*PERIOD,last:(start+count)*PERIOD};
}
function fundingDue(q,d){
 if(!q||d%PERIOD||d<q.first||d>q.last)return 0;
 const n=1+(d-q.first)/PERIOD;
 return Math.floor(q.total*n/q.count)-Math.floor(q.total*(n-1)/q.count);
}
function fundingLeft(q,day){
 return q.total-Math.floor(q.total*Math.min(q.count,Math.max(0,Math.floor(day/PERIOD)-Math.floor(q.day/PERIOD)))/q.count);
}
function fundingSchedule(s){
 const rows=[];
 s.clubBasic?.events?.forEach((e,i)=>{if(e.kind==='funding')rows.push(schedule(e.source,e.day,e.amount,i+2));});
 return rows;
}
function fundingOffer(source,day,cost,contract,rows){
 if(source!=='sponsor'&&source!=='credit')return null;
 const sponsor=source==='sponsor';
 if(rows.some(q=>q.source===source&&(sponsor?yr(q.day)===yr(day):q.last>day)))return null;
 const dues=Math.floor(yr(day)*B.SEASON_DAYS/PERIOD)-Math.floor(day/PERIOD);
 const amount=sponsor?Math.min(Math.floor(cost/3),Math.floor((contract?.period||0)*dues/2)):Math.floor(cost/2);
 return amount>0?schedule(source,day,amount):null;
}
function fundOrder(s,a,cost,day){
 if(!Object.hasOwn(a,'funding')){if(cost>spendable(s))throw Error('budget');return;}
 if(!stadiumPolicy(s)||a.revision!==s.rev||Object.keys(a).length!==4||
    (s.coaching&&s.coaching.current?.club!==s.clubId))throw Error('clubBoundary');
 const m=model(s),offer=fundingOffer(a.funding,day,cost,m.contracts.get(yr(day)),m.funding);
 if(!offer)throw Error('clubBoundary');
 if(cost-offer.amount>spendable(s))throw Error('budget');
 s.clubBasic.events.push({kind:'funding',version:1,day,source:offer.source,amount:offer.amount});
}
function model(s,observe=false){const c=s.clubBasic;if(!c)return null;const ticket=ticketPrice(s),throughDay=B.clock(s).day,levels=initialLevels(),money=new Map(),contracts=new Map(),matches=new Map(),seasons=new Map(),projects=new Map(),pending=new Map(),appointments=new Map(),coachContracts=new Set(),medicalContracts=new Set();let coachPriority='balanced',fans=initialSupporters(c.openingTier),reputation=initialReputation(c.openingTier),lastAttendance=null,last=c.openingDay,idx=0,rule3Seen=false;
 // AX10 observation only: the existing replay is authoritative. Capture a bounded
 // home-match history and the opening-of-season (or first available) reference.
 const funding=[];
 let fanYear=0,opening,benchmark,extraSeats=0,partnerRate=0,community;
 function evolve(e,year){
  const archive=s.journey?.history[year-1];
  if(year!==fanYear){
   fanYear=year;opening=fans;benchmark=fanBenchmark(s.country,archive?.tier??s.tier);
  }
  const closing=e.kind==='season';
  const international=closing?(s.world?.history||[]).filter(h=>h.season===year&&h.winner===s.clubId&&!['national','national-super'].includes(h.kind)).length:0;
  const previous=reputation;
  ({fans,reputation}=fanResult(fans,reputation,opening,benchmark,e,closing&&archive?.rank===1,international));
  if(idx>=c.commercialStart)reputation=sportingReputation(previous,reputation,archive?.tier??s.tier,e);
 }
 const referenceDay=Math.max(c.openingDay,(yr(throughDay)-1)*B.SEASON_DAYS+1);
 const observation=observe?{reference:{day:referenceDay,supporters:fans,reputation},recentHome:[]}:null;
 const add=(id,day,kind,amount)=>{if(money.has(id)||!Number.isSafeInteger(amount)||!amount)fail();money.set(id,{id,day,kind,amount});};
 for(const e of c.events){idx++;if(!e||!int(e.day,last,throughDay)||yr(e.day)<c.openingSeason)fail();last=e.day;const year=yr(e.day);
  const advanced=!!s.clubAdvanced&&idx>s.clubAdvanced.firstEvent;
  const marked=e.ruleOf3!==undefined,three=marked&&e.ruleOf3===1;
  if(marked&&(!three||!threeFacility(e.target)||!['project','downsizing'].includes(e.kind)||!ruleOf3Boundary(s)||e.day<s.finance.economyStartDay))fail();
  if(rule3Seen&&threeFacility(e.target)&&['project','downsizing','investment'].includes(e.kind)&&!three)fail();
  if(three)rule3Seen=true;
  if(e.seats!==undefined){
   if(!advanced||!stadiumPolicy(s)||!(idx>=c.stadiumStart)||e.target!=='stadium'||levels.stadium!==5||e.level!==5||!int(e.seats,-BLOCK,BLOCK))fail();
   if(e.kind==='project'){
    if(!three||Object.keys(e).length!==8||pending.has('facility')||e.seats!==BLOCK||capacity(levels,extraSeats)+BLOCK>MAX_SEATS||e.cost!==standCost(s)||e.dueDay!==e.day+90)fail();
    const p={...e,id:idx,completedDay:null};
    projects.set(idx,p);pending.set('facility',p);add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);
   }else if(e.kind==='completion'){
    const p=projects.get(e.project);
    if(!p||p!==pending.get('facility')||p.seats!==BLOCK||e.seats!==BLOCK||e.day<p.dueDay||Object.keys(e).length!==6)fail();
    p.completedDay=e.day;pending.delete('facility');extraSeats+=BLOCK;
   }else if(e.kind==='downsizing'){
    if(!three||Object.keys(e).length!==6||pending.has('facility')||e.seats!==-BLOCK||extraSeats<BLOCK)fail();
    extraSeats-=BLOCK;
   }else fail();
  }else if(e.kind==='project'){const k=e.target;if(k==='services'){if(!servicesBoundary(s)||e.day<s.finance.economyStartDay)fail();levels.services??=0;}if(!advanced||!Object.hasOwn(specs,k)||levels[k]>=specs[k].max||pending.has(group(k))||e.level!==nextLevel(k,levels[k],three)||e.cost!==upgradeCost(k,levels[k],e.level,s,idx>=c.medicalStart)||e.dueDay!==e.day+upgradeDays(k,levels[k],e.level)||three&&Object.keys(e).length!==7)fail();const p={...e,id:idx,completedDay:null};projects.set(idx,p);pending.set(group(k),p);add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);}
  else if(e.kind==='completion'){const p=projects.get(e.project);if(!advanced||!p||p.completedDay!==null||pending.get(group(p.target))!==p||e.day<p.dueDay||e.target!==p.target||e.level!==p.level||e.level!==nextLevel(e.target,levels[e.target],p.ruleOf3===1))fail();p.completedDay=e.day;pending.delete(group(p.target));levels[e.target]=p.level;if(group(e.target)==='staff'&&!appointments.has(e.target))appointments.set(e.target,{day:e.day,id:e.project});}
  else if(e.kind==='downsizing'){const k=e.target;if(k==='stadium'&&extraSeats)fail();if(!advanced||s.finance?.economyStartDay===undefined||e.day<s.finance.economyStartDay||!Object.hasOwn(specs,k)||pending.has(group(k))||levels[k]<=specs[k].initial||e.level!==lowerLevel(k,levels[k],three)||Object.keys(e).length!==(three?5:4))fail();levels[k]=e.level;if(group(k)==='staff'&&!levels[k]){if(k==='coach'&&coachContracts.has(year)||k==='physio'&&medicalContracts.has(year))fail();appointments.delete(k);if(k==='coach')coachPriority='balanced';}}
  else if(e.kind==='staff-contract'){const medical=B.medicalContract(e),role=medical?'physio':'coach',signed=medical?medicalContracts:coachContracts,candidate=(medical?medicalCandidates(s,e.day):staffCandidates(s,e.day)).find(c=>c.id===e.id);if(!advanced||!s.worldEvolution||e.day<s.worldEvolution.openingDay||medical&&(!medicalBoundary(s)||e.day<s.finance.economyStartDay)||!levels[role]||!candidate||signed.has(year)||Object.keys(e).length!==Object.keys(candidate).length+2||Object.keys(candidate).some(k=>candidate[k]!==e[k]))fail();signed.add(year);add('club-invest:'+idx,e.day,'clubInvestment',-e.fee);}
  else if(e.kind==='staff-focus'){if(!advanced||!levels.coach||!priorities.includes(e.priority)||e.priority===coachPriority)fail();coachPriority=e.priority;}
  else if(e.kind==='investment'){const k=e.target;if(advanced||k==='services')fail();if(!Object.hasOwn(specs,k)||levels[k]>=specs[k].max||e.level!==levels[k]+1||e.cost!==price(k,levels,s))fail();levels[k]++;if(group(k)==='staff'&&!appointments.has(k))appointments.set(k,{day:e.day,id:idx});add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);}
  else if(e.kind==='funding'){
   const next=c.events[idx];
   if(!advanced||!stadiumPolicy(s)||e.day<s.finance.economyStartDay||Object.keys(e).length!==5||e.version!==1||
      next?.kind!=='project'||next.day!==e.day||!Number.isSafeInteger(next.cost))fail();
   const q=fundingOffer(e.source,e.day,next.cost,contracts.get(year),funding);
   if(!q||q.amount!==e.amount)fail();
   funding.push({...q,project:idx+1});
   add('funding:'+(idx+1),e.day,e.source==='credit'?'projectCredit':'sponsorAdvance',q.amount);
  }
  else if(e.kind==='community'){
   if(!advanced||!stadiumPolicy(s)||e.day<s.finance.economyStartDay||Object.keys(e).length!==5||e.version!==1||!validCommunity(e,community))fail();
   community={passes:e.passes,outreach:e.outreach,loyalty:community?.loyalty??0};
  }
  else if(e.kind==='partners'){
   if(!advanced||!stadiumPolicy(s)||e.day<s.finance.economyStartDay||Object.keys(e).length!==4||e.version!==1||!partnerRates.includes(e.percent)||partnerRate===e.percent)fail();
   partnerRate=e.percent;
  }
  else if(e.kind==='sponsor'){if(!allowedSponsor(s,e.plan)||contracts.has(year)||e.plan==='attendance'&&(e.day<s.finance.economyStartDay||Object.keys(e).length!==3))fail();const terms=idx>=c.commercialStart?sponsorTerms(s,year,e.plan,fans,reputation):offer(e.plan,reputation,s);contracts.set(year,{...terms,day:e.day});}
  else if(e.kind==='match'){if(e.boost!==undefined&&(!e.home||![10,15,20,25,30,35,40].includes(e.boost)))fail();if(typeof e.id!=='string'||matches.has(e.id)||!e.id.startsWith(year+':')||!['league','national','international'].includes(e.competition)||typeof e.home!=='boolean'||!int(e.gf,0,100)||!int(e.ga,0,100))fail();matches.set(e.id,e);const cup=e.competition!=='league';
   if(e.home){
    const seats=capacity(levels,extraSeats),demand=matchAttendance(fans,seats,cup,e.boost);
    const rate=idx>=c.stadiumStart?leagueTicket(s,s.journey?.history[year-1]?.tier??s.tier):ticket;
    const block=partnerRate||community?partnerGate(s,demand,seats,rate,partnerRate,community):null,attendance=block?.attendance??demand;
    lastAttendance={id:e.id,day:e.day,attendance,capacity:seats,income:block?.income??(idx>=c.pricingStart?ticketRevenue(s,attendance,rate):ECON.commercial(attendance*rate,s)),...(block?{partners:block.partners}:{})};
    if(community){
     const {subscribers,returning,bus,school,nextLoyalty}=block;
     lastAttendance.community={subscribers,returning,bus,school,loyalty:nextLoyalty};
     community.loyalty=nextLoyalty;
    }
    add('gate:'+e.id,e.day,'gate',lastAttendance.income);if(levels.services){const amount=serviceReceipt(attendance,s);lastAttendance.servicesIncome=amount;if(amount)add('services:'+e.id,e.day,'matchdayIncome',amount);}if(contracts.get(year)?.plan==='attendance'){const amount=homeBonus(contracts.get(year),attendance,s);lastAttendance.sponsorBonus=amount;if(amount)add('club-attendance:'+e.id,e.day,'sponsorAttendance',amount);}if(observation){observation.recentHome.push({...lastAttendance,competition:e.competition});if(observation.recentHome.length>6)observation.recentHome.shift();}}
   const contract=contracts.get(year),win=e.gf>e.ga;if(win&&contract&&contract.win)add('club-win:'+e.id,e.day,'sponsorWin',contract.win);
   if(idx>=c.fanStart)evolve(e,year);else {fans=clamp(fans+(win?(cup?24:12):e.gf===e.ga?2:-8),50,100000);reputation=clamp(reputation+(win?(cup?2:1):e.gf===e.ga?0:-1),0,100);}
  // League, two domestic cups, continental competition, European Super Cup
  // and two global trophies. validate() also reconciles each win with history.
  }else if(e.kind==='season'){if(seasons.has(year)||!int(e.promotion,-1,1)||!int(e.trophies,0,7))fail();seasons.set(year,e);if(idx>=c.fanStart)evolve(e,year);else {fans=clamp(fans+e.promotion*100+e.trophies*80,50,100000);reputation=clamp(reputation+e.promotion*5+e.trophies*4,0,100);}}
  else fail();
  if(observation&&e.day<referenceDay){observation.reference.supporters=fans;observation.reference.reputation=reputation;}
 }
 for(let d=(Math.floor(c.openingDay/PERIOD)+1)*PERIOD;d<=throughDay;d+=PERIOD){const contract=contracts.get(yr(d));if(contract&&contract.day<d){
  const advance=funding.find(q=>q.source==='sponsor'&&q.first<=d&&d<=q.last);
  add('club-sponsor:'+d,d,'sponsorIncome',contract.period-fundingDue(advance,d));
 }}
 return {levels,extraSeats,partnerRate,community,funding,fans,reputation,lastAttendance,contracts,matches,seasons,money,projects,pending,appointments,coachPriority,...(observation?{observation}:{})};
}
// Current-career fallback is invoked only by a sporting command on its private state copy.
function ensureSponsor(s){if(!attendanceBoundary(s)||!s.clubBasic)return false;const day=B.clock(s).day;if(model(s).contracts.has(yr(day)))return false;startCommercial(s);s.clubBasic.events.push({kind:'sponsor',day,plan:'local'});return true;}
function command(s,a){if(a.type==='club-advanced-enable'){enableAdvanced(s);return;}if(!s.clubBasic||!(a.type==='club-sponsor'?sponsorMutable(s):mutable(s)))throw Error('clubBoundary');const c=s.clubBasic,day=B.clock(s).day;
 if(a.type==='club-community'){
  if(!stadiumPolicy(s)||!s.clubAdvanced||a.revision!==s.rev||Object.keys(a).length!==4||
     (s.coaching&&s.coaching.current?.club!==s.clubId)||!validCommunity(a,model(s).community))throw Error('clubBoundary');
  c.events.push({kind:'community',version:1,day,passes:a.passes,outreach:a.outreach});
  return;
 }
 if(a.type==='club-partners'){
  if(!stadiumPolicy(s)||a.revision!==s.rev||!partnerRates.includes(a.percent)||Object.keys(a).length!==3||
     (s.coaching&&s.coaching.current?.club!==s.clubId)||model(s).partnerRate===a.percent)throw Error('clubBoundary');
  c.events.push({kind:'partners',version:1,day,percent:a.percent});
  return;
 }
 if(a.target==='stadium'&&c.levels.stadium===5&&stadiumPolicy(s)&&['club-invest','club-downsize'].includes(a.type)){
  const m=model(s);
  if(m.pending.has('facility'))throw Error('clubProjectBusy');
  if(a.type==='club-invest'){
   if(capacity(m.levels,m.extraSeats)>=MAX_SEATS)throw Error('clubInvestment');
   const cost=standCost(s);fundOrder(s,a,cost,day);
   startStadium(s);
   c.events.push({kind:'project',day,target:'stadium',level:5,cost,dueDay:day+90,ruleOf3:1,seats:BLOCK});return;
  }
  if(m.extraSeats){
   c.events.push({kind:'downsizing',day,target:'stadium',level:5,ruleOf3:1,seats:-BLOCK});return;
  }
 }
 if(a.type==='club-invest'){const k=a.target;if(k==='services'){if(!servicesBoundary(s))throw Error('clubBoundary');c.levels.services??=0;}if(!Object.hasOwn(specs,k)||c.levels[k]>=specs[k].max)throw Error('clubInvestment');const three=tierDecision(s,k),to=nextLevel(k,c.levels[k],three),cost=upgradeCost(k,c.levels[k],to,s);if(s.clubAdvanced){const m=model(s);if(m.pending.has(group(k)))throw Error('clubProjectBusy');
 fundOrder(s,a,cost,day);
 if(advancedMedical(k,to,s)&&c.medicalStart===undefined)c.medicalStart=c.events.length+1;
 c.events.push({kind:'project',day,target:k,level:to,cost,dueDay:day+upgradeDays(k,c.levels[k],to),...(three?{ruleOf3:1}:{})});}else{if(Object.hasOwn(a,'funding'))throw Error('clubBoundary');if(cost>spendable(s))throw Error('budget');c.levels[k]++;c.events.push({kind:'investment',day,target:k,level:c.levels[k],cost});}}
 else if(a.type==='club-complete'){if(!s.clubAdvanced)throw Error('clubBoundary');const p=model(s).projects.get(a.project);if(!p||p.completedDay!==null||day<p.dueDay)throw Error('clubProjectDue');c.levels[p.target]=p.level;c.events.push({kind:'completion',day,project:p.id,target:p.target,level:p.level,...(p.seats?{seats:p.seats}:{})});}
 else if(a.type==='club-downsize'){const k=a.target;if(k==='coach'&&c.levels.coach===1&&specialist(s)||k==='physio'&&c.levels.physio===1&&B.medicalSpecialist(s))throw Error('staffContractActive');if(!s.clubAdvanced||s.finance?.economyStartDay===undefined||!Object.hasOwn(specs,k)||!Number.isInteger(c.levels[k])||c.levels[k]<=specs[k].initial)throw Error('clubDownsize');const m=model(s);if(m.pending.has(group(k)))throw Error('clubProjectBusy');const three=tierDecision(s,k);c.levels[k]=lowerLevel(k,c.levels[k],three);c.events.push({kind:'downsizing',day,target:k,level:c.levels[k],...(three?{ruleOf3:1}:{})});}
 else if(a.type==='staff-contract'){const medical=typeof a.id==='string'&&a.id.startsWith('physio:');if(!s.worldEvolution||!s.clubAdvanced||(medical?!medicalBoundary(s)||!c.levels.physio||B.medicalSpecialist(s):!c.levels.coach||specialist(s)))throw Error('staffContractActive');const v=(medical?medicalCandidates(s,day):staffCandidates(s,day)).find(v=>v.id===a.id);if(!v)throw Error('staffCandidate');if(v.fee>spendable(s))throw Error('budget');c.events.push({kind:'staff-contract',day,...v});}
 else if(a.type==='staff-focus'){if(!s.clubAdvanced||!c.levels.coach||!priorities.includes(a.priority)||a.priority===priority(s))throw Error('clubStaffFocus');c.events.push({kind:'staff-focus',day,priority:a.priority});}
 else if(a.type==='club-sponsor'){if(!allowedSponsor(s,a.plan)||model(s).contracts.has(yr(day)))throw Error('clubSponsor');startCommercial(s);c.events.push({kind:'sponsor',day,plan:a.plan});}
 else throw Error('command');
}
function matchEvent(s,x){const r=x.result,home=r.home===s.clubId;return {kind:'match',id:x.id,day:x.day,competition:x.competition,home,gf:home?r.h:r.a,ga:home?r.a:r.h};}
function seasonEvent(s,year,day){const r=s.journey.history[year-1],cups=(s.world?.history||[]).filter(h=>h.season===year&&h.winner===s.clubId).length;return {kind:'season',day,promotion:Math.sign(r.tier-r.to),trophies:cups+(r.rank===1?1:0)};}
function advance(before,after,currentPolicy,interest){if(!before.clubBasic)return;const from=B.clock(before),to=B.clock(after),events=after.clubBasic.events;
 const record=e=>{
  if(currentPolicy)startCommercial(after);
  if(currentPolicy&&stadiumPolicy(after)&&e.kind==='match'&&e.home){
   if(after.tier<4)startStadium(after);
   if(after.clubBasic.levels.stadium>1&&after.clubBasic.pricingStart===undefined)after.clubBasic.pricingStart=events.length+1;
  }
  if(currentPolicy&&ECON.active(after)&&ruleOf3Boundary(after)&&after.clubBasic.fanStart===undefined)after.clubBasic.fanStart=events.length+1;
  events.push(e);
 };
 if(to.season!==from.season){record(seasonEvent(after,from.season,from.day));return;}
 if(before.round===after.round&&(before.world?.current?.rounds.length||0)===(after.world?.current?.rounds.length||0))return;
 const played=new Set(B.calendar(before).filter(x=>x.result).map(x=>x.id));for(const x of B.calendar(after))if(x.result&&!played.has(x.id)&&[x.result.home,x.result.away].includes(after.clubId)){
  const e=matchEvent(after,x);
  // Freeze demand at kickoff. Later rivalry changes must never reprice tickets.
  const boost=e.home&&interest?.(x.result.home,x.result.away,e.competition!=='league');
  if(boost)e.boost=boost;
  record(e);
 }
}
function validate(s){if(s.clubBasic===undefined){if(s.clubAdvanced!==undefined)fail();return;}const c=s.clubBasic,clock=B.clock(s);if(!s.competitionBasic||!c||c.version!==VERSION||!int(c.openingSeason,s.competitionBasic.openingSeason,clock.season)||c.openingDay!==(c.openingSeason-1)*B.SEASON_DAYS+1||c.openingTier!==(s.journey?.history[c.openingSeason-1]?.tier??s.tier)||!Array.isArray(c.events)||!c.levels)fail();
 if(c.medicalStart!==undefined){
  if(!B.medicalPolicy(s)||!int(c.medicalStart,1,c.events.length))fail();
  const first=c.events[c.medicalStart-1];
  if(first?.kind!=='project'||first.target!=='medical'||first.level!==5||first.ruleOf3!==1)fail();
 }
 if(c.pricingStart!==undefined){
  if(!stadiumPolicy(s)||!int(c.pricingStart,1,c.events.length))fail();
  const first=c.events[c.pricingStart-1];
  if(first?.kind!=='match'||!first.home)fail();
 }
 if(c.stadiumStart!==undefined){
  if(!stadiumPolicy(s)||!int(c.stadiumStart,1,c.events.length))fail();
  const first=c.events[c.stadiumStart-1];
  if(!(first?.kind==='match'&&first.home||first?.kind==='project'&&first.seats===BLOCK))fail();
 }
 if(c.commercialStart!==undefined&&(!ECON.active(s)||!ruleOf3Boundary(s)||!int(c.commercialStart,1,c.events.length)||!['sponsor','match','season'].includes(c.events[c.commercialStart-1]?.kind)))fail();
 if(c.fanStart!==undefined&&(!ECON.active(s)||!ruleOf3Boundary(s)||!int(c.fanStart,1,c.events.length)||!['match','season'].includes(c.events[c.fanStart-1]?.kind)))fail();
 const a=s.clubAdvanced;if(a!==undefined){if(!a||a.version!==1||!s.basicEdition||!s.finance||Object.keys(a).length!==3||!int(a.openingDay,c.openingDay,clock.day)||!int(a.firstEvent,0,c.events.length)||(c.events[a.firstEvent-1]?.day??0)>a.openingDay||(c.events[a.firstEvent]?.day??Infinity)<a.openingDay)fail();}
 const m=model(s);if(Object.keys(c.levels).length!==Object.keys(m.levels).length||Object.keys(m.levels).some(k=>c.levels[k]!==m.levels[k]))fail();
 const current=B.calendar(s).filter(x=>x.result&&[x.result.home,x.result.away].includes(s.clubId));for(const x of current)if(JSON.stringify(m.matches.get(x.id))!==JSON.stringify({...matchEvent(s,x),boost:m.matches.get(x.id)?.boost}))fail();const matchesByYear=new Map(),cupsByYear=new Map();for(const e of m.matches.values()){const year=yr(e.day);if(!matchesByYear.has(year))matchesByYear.set(year,[]);matchesByYear.get(year).push(e);}for(const h of s.world?.history||[]){if(!cupsByYear.has(h.season))cupsByYear.set(h.season,[]);cupsByYear.get(h.season).push(h);}if((matchesByYear.get(clock.season)||[]).length!==current.length)fail();
 for(let y=c.openingSeason;y<clock.season;y++){const e=m.seasons.get(y),r=s.journey.history[y-1];if(!e||JSON.stringify(e)!==JSON.stringify(seasonEvent(s,y,e.day)))fail();const a=(matchesByYear.get(y)||[]).filter(x=>x.competition==='league');const rounds=(r.clubs+r.clubs%2-1)*2,step=Math.min(7,Math.max(1,Math.floor(300/rounds)));if(a.some(x=>{const m=new RegExp(`^${y}:league:${r.tier}:(\\d+)$`).exec(x.id);return !m||!int(Number(m[1]),0,rounds-1)||x.day!==B.leagueDate(s,Number(m[1]),y,rounds);})||a.filter(x=>x.home).length!==r.clubs-1||a.length!==r.played||a.reduce((n,x)=>n+x.gf,0)!==r.gf||a.reduce((n,x)=>n+x.ga,0)!==r.ga||a.filter(x=>x.gf>x.ga).length!==r.wins||a.filter(x=>x.gf===x.ga).length!==r.draws)fail();
  const cups=cupsByYear.get(y)||[];let round=0,lastCupSlot=0,lastDay=B.leagueDate(s,rounds-1,y,rounds);for(const h of cups)for(const [i,rs] of h.rounds.entries()){const opening=h.kind==='national-super';if(!opening){round++;lastCupSlot=B.cupSlot(s,h.kind,i,round-i-1,y)+1;}const date=B.cupDate(s,h.kind,i,opening?0:round-i-1,y);lastDay=Math.max(lastDay,date);const f=rs.find(f=>[f.home,f.away].includes(s.clubId));if(!f)continue;const v=m.matches.get([y,'cup',h.kind||'world',opening?1:round].join(':'));if(!v||v.day!==date||v.competition!==B.cupCompetition(h)||v.home!==(f.home===s.clubId)||v.gf!==(v.home?f.h:f.a)||v.ga!==(v.home?f.a:f.h))fail();}if(Number.isSafeInteger(s.followOnFromSeason)&&y>=s.followOnFromSeason)for(const h of [...(s.world?.continentalRecords||[]).filter(q=>q.kind==='super'),...(s.world?.globalRecords||[])])if(h.season===y)lastDay=Math.max(lastDay,B.cupDate(s,h.kind,h.rounds.length-1,0,y));const count=cups.flatMap(h=>h.rounds).flat().filter(f=>[f.home,f.away].includes(s.clubId)).length;if(e.day!==lastDay||(matchesByYear.get(y)||[]).filter(x=>x.competition!=='league').length!==count)fail();
 }
 if(m.seasons.size!==clock.season-c.openingSeason)fail();
}
function finance(s){return model(s)?.money||new Map();}
function staffName(s,k,appointment){let h=s.seed>>>0;for(const x of k+':'+appointment.id+':r25.9')h=Math.imul(h^x.charCodeAt(0),16777619)>>>0;const first=['Alex','Daniel','Marco','Robin','Adrian','Sam','Luca','Nico'],last=['Marin','Costa','Vega','Ionescu','Silva','Novak','Rossi','Meyer'];return first[h%first.length]+' '+last[(h>>>8)%last.length];}
function advancedView(s,m,day){if(!s.clubAdvanced)return {active:false,canEnable:advancedBoundary(s)};return {active:true,canEnable:false,day,priority:m.coachPriority,priorities:priorities.slice(),...(s.worldEvolution?{specialist:specialist(s,day)??null,candidates:staffCandidates(s,day),canContract:mutable(s)&&m.levels.coach>0&&!specialist(s,day)}:{}),...(medicalBoundary(s)?{medical:B.medicalSpecialist(s,day)??null,medicalCandidates:medicalCandidates(s,day),canMedicalContract:mutable(s)&&m.levels.physio>0&&!B.medicalSpecialist(s,day)}:{}),staff:staffTargets.map(k=>({target:k,level:m.levels[k],...(m.appointments.has(k)?{name:staffName(s,k,m.appointments.get(k)),since:m.appointments.get(k).day}: {})})),projects:[...m.pending.values()].map(p=>({...p,remaining:Math.max(0,p.dueDay-day),ready:day>=p.dueDay})),history:[...m.projects.values()].filter(p=>p.completedDay!==null).slice(-8).reverse().map(p=>({...p})),completed:[...m.projects.values()].filter(p=>p.completedDay!==null).length,canManage:mutable(s)};}
// Same replay owns the project's cost, upkeep and actual matchday receipts.
function servicesView(s,m,day){
 if(!servicesBoundary(s))return null;
 const level=m.levels.services||0,project=m.pending.get('facility'),pending=project?.target==='services'?{...project,remaining:Math.max(0,project.dueDay-day),ready:day>=project.dueDay}:null;
 const attendance=n=>partnerGate(s,n,capacity(m.levels,m.extraSeats),leagueTicket(s,s.tier),m.partnerRate,m.community).attendance;
 const perHome=serviceReceipt(attendance(m.fans),s),perCup=serviceReceipt(attendance(Math.floor(m.fans*1.25)),s),cost=price('services',{services:0},s),upkeep=upkeepRate('services',s);
 const homeMatches=s.teams.length-1,annualNet=homeMatches*perHome-13*upkeep;
 let income=0,seasonIncome=0;for(const e of m.money.values())if(e.kind==='matchdayIncome'){income+=e.amount;if(yr(e.day)===yr(day))seasonIncome+=e.amount;}
 return {level,pending,cost,upkeep,days:projectDays('services',{services:0}),affordable:spendable(s)>=cost,busy:!!project,canOrder:mutable(s)&&!project&&!level&&spendable(s)>=cost,canClose:mutable(s)&&!project&&!!level,perHome,perCup,homeMatches,annualNet,paybackSeasons:annualNet>0?Math.ceil(cost/annualNet):null,income,seasonIncome};
}
// ECON-05. A quote is read-only. Pending works retain their actual target
// and paid price, including intermediate levels in historical careers.
const trainingPolicy=s=>ECON.active(s)&&ruleOf3Boundary(s)&&!!s.squad?.trainingEvolution;
const trainingPoints=(s,level=s.clubBasic?.levels.training??1)=>(level-1)*(trainingPolicy(s)?2:1);
function trainingLimit(s,age,level=s.clubBasic?.levels.training??1){
 const tier=trainingPolicy(s)?Math.floor((level-1)/2):0;
 return age<=23?6+tier:age<=28?4+(tier===2?1:0):age<=35?2:0;
}
function medicalPreview(s,level){
 // Same staff and fixture list on both sides, as if each centre were ready today.
 const clubBasic={...s.clubBasic,levels:{...s.clubBasic.levels,medical:level}};
 const day=B.clock(s).day,daysFor=n=>B.injuryDuration({...s,clubBasic},s.clubId,n,day);
 const days=daysFor(14);
 if(!B.medicalPolicy(s))return {days};
 const long=daysFor(28),result={days,medium:daysFor(21),long};
 const matches=s.schedule.flatMap((fs,i)=>{
  if(i<s.round||!fs.some(f=>f.home===s.clubId||f.away===s.clubId))return [];
  const date=B.leagueDay(s,i);
  return date<day?[]:[{round:i+1,date}];
 });
 if(matches.length>1){
  const first=matches[0];
  result.round=first.round;
  result.missed=matches.filter(m=>m.date>first.date&&m.date<first.date+long).length;
 }
 return result;
}
function facilityPreview(s,x,pending){
 const k=x.target;
 if(!x.ruleOf3||!['academy','training','medical'].includes(k))return null;
 const benefit=level=>{
  const n=level-1;
  if(k==='academy')return {attributes:n*2,intakePotential:n*2,youthXP:s.academyEvolution?Math.floor(n/2):null};
  if(k==='training')return {points:trainingPoints(s,level)};
  return medicalPreview(s,level);
 };
 const current=benefit(x.level),unit=upkeepRate(k,s),upkeep=(x.level-1)*unit;
 if(!pending&&x.cost===null)return {current,upkeep,next:null};
 const level=pending?pending.level:x.level+x.delta;
 const cost=pending?pending.cost:x.cost,extra=(level-x.level)*unit;
 return {current,upkeep,next:benefit(level),extra,paid:!!pending,
  balanceAfter:pending?null:spendable(s)-cost,investmentAndDues:cost+12*extra};
}
function investmentView(s,m,k){
 if(k==='stadium'&&m.levels.stadium===5&&stadiumPolicy(s)){
  const busy=m.pending.has('facility'),canExpand=capacity(m.levels,m.extraSeats)<MAX_SEATS;
  const cost=canExpand?standCost(s):null;
  return {target:k,level:5,max:5,visibleLevel:3,visibleMax:3,nextVisibleLevel:canExpand?3:null,ruleOf3:true,
   cost,delta:0,seatGain:canExpand?BLOCK:0,seatLoss:m.extraSeats?BLOCK:0,affordable:canExpand&&cost<=spendable(s),
   days:canExpand?90:0,busy,extraUpkeep:canExpand?standUpkeep(s):0,downUpkeep:m.extraSeats?standUpkeep(s):2*upkeepRate(k,s),
   downVisibleLevel:m.extraSeats?3:2,canDownsize:!busy};
 }
 const level=m.levels[k],three=tierDecision(s,k),to=nextLevel(k,level,three),down=lowerLevel(k,level,three),cost=to===null?null:upgradeCost(k,level,to,s);
 return {target:k,level,max:specs[k].max,visibleLevel:three?visibleLevel(k,level):level,visibleMax:three?3:specs[k].max,nextVisibleLevel:to===null?null:three?visibleLevel(k,to):to,ruleOf3:three,cost,delta:to===null?0:to-level,affordable:cost!==null&&cost<=spendable(s),...(s.clubAdvanced?{days:to===null?0:upgradeDays(k,level,to),busy:m.pending.has(group(k))}:{}),...(s.finance?.economyStartDay!==undefined?{extraUpkeep:(to===null?0:to-level)*upkeepRate(k,s),downUpkeep:(down===null?0:level-down)*upkeepRate(k,s),downVisibleLevel:down===null?null:three?visibleLevel(k,down):down,canDownsize:!!s.clubAdvanced&&down!==null&&!m.pending.has(group(k))&&!(k==='coach'&&level===1&&specialist(s))&&!(k==='physio'&&level===1&&B.medicalSpecialist(s,dayOf(s)))}:{})};
}
// Advisory only: earliest possible completion of already paid projects.
function pendingUpkeep(c,dueDay,s){
 return (c.advanced?.projects||[]).reduce((sum,p)=>sum+(p.dueDay<dueDay?(p.seats?standUpkeep(s):(p.level-c.levels[p.target])*upkeepRate(p.target,s)):0),0);
}
const dayOf=s=>B.clock(s).day;
// Separate comparison only; conservative finance outlook still excludes bonuses.
function commercialView(s,m,day,contract,nextCapacity){
 const year=yr(day),end=year*B.SEASON_DAYS,dues=Math.floor(end/PERIOD)-Math.floor(day/PERIOD);
 const league=B.calendar(s).filter(x=>x.competition==='league'&&x.fixture&&!x.result&&x.day>=day&&x.day<=end);
 const home=league.filter(x=>x.fixture.home===s.clubId).length,games=league.length,attendance=partnerGate(s,m.fans,capacity(m.levels,m.extraSeats),leagueTicket(s,s.tier),m.partnerRate,m.community).attendance;
 const plans=sponsorPlans(s).map(plan=>ECON.active(s)?sponsorTerms(s,year,plan,m.fans,m.reputation):offer(plan,m.reputation,s)),local=plans.find(x=>x.plan==='local');
 const advance=m.funding.find(q=>q.source==='sponsor'&&yr(q.day)===year);
 const compare=x=>{const perHome=x.plan==='attendance'?homeBonus(x,attendance,s):0,scenarioWins=Math.floor(games/2),floor=x.period*dues-(x===contract&&advance?fundingLeft(advance,day):0),example=floor+perHome*home+x.win*scenarioWins;
  const gap=Math.max(0,(local.period-x.period)*dues),perEvent=perHome||x.win;
  return {floor,example,perHome,scenarioWins,breakEven:gap===0?0:perEvent?Math.ceil(gap/perEvent):null};
 };
 const received={fixed:0,bonus:0},revenue={tickets:0,services:0,total:0};
 for(const e of s.finance.entries)if(yr(e.day)===year){if(e.kind==='sponsorIncome'||e.kind==='sponsorAdvance')received.fixed+=e.amount;else if(e.kind==='sponsorWin'||e.kind==='sponsorAttendance')received.bonus+=e.amount;else if(e.kind==='gate')revenue.tickets+=e.amount;else if(e.kind==='matchdayIncome')revenue.services+=e.amount;}
 revenue.total=revenue.tickets+revenue.services+received.fixed+received.bonus;
 const next=nextCapacity===null?attendance:partnerGate(s,m.fans,nextCapacity,leagueTicket(s,s.tier),m.partnerRate,m.community).attendance;
 const medium=contract?.plan==='attendance'?contract:plans.find(x=>x.plan==='attendance');
 const expansion=nextCapacity===null?null:{attendance:next,bonusGain:homeBonus(medium,next,s)-homeBonus(medium,attendance,s),serviceGain:serviceReceipt(next,s)-serviceReceipt(attendance,s)};
 return {dues,home,games,attendance,expansion,received,revenue,reference:m.observation.reference,recentHome:m.observation.recentHome.slice().reverse(),offers:plans.map(x=>({...x,...compare(x)})),active:contract?compare(contract):null};
}
function view(s){if(!s.clubBasic)return null;const m=model(s,attendanceBoundary(s)),c=s.clubBasic,day=B.clock(s).day,contract=m.contracts.get(yr(day)),stadium=investmentView(s,m,'stadium'),nextCapacity=stadium.cost===null?null:capacity({stadium:m.levels.stadium+stadium.delta},m.extraSeats+(stadium.seatGain||0));
 const ticket=leagueTicket(s,s.tier),expected=partnerGate(s,m.fans,capacity(m.levels,m.extraSeats),ticket,m.partnerRate,m.community);
 const projection=stadium.cost!==null?stadiumProjection(capacity(m.levels,m.extraSeats),m.fans,ticket,stadium.cost,nextCapacity,s,m.partnerRate,m.community):null;
 const commercial=attendanceBoundary(s)?commercialView(s,m,day,contract,nextCapacity):null;return {nextCapacity,...(m.community?{community:m.community}:{}),ruleOf3:ruleOf3Boundary(s),...(commercial?{commercial}:{}),advanced:advancedView(s,m,day),levels:{...m.levels},capacity:capacity(m.levels,m.extraSeats),supporters:m.fans,...(ECON.active(s)&&ruleOf3Boundary(s)?fanProfile(s.country,s.tier,m.fans,m.reputation):{}),...(stadiumPolicy(s)?{ticketBase:ticket,ticketUnit:expected.income/expected.attendance,...(m.partnerRate?{partnerRate:m.partnerRate}:{})}:{}),stadiumProjection:projection&&stadiumPolicy(s)?returnEstimate(s,projection,stadium,day):projection,reputation:m.reputation,lastAttendance:m.lastAttendance,...(servicesBoundary(s)?{services:servicesView(s,m,day)}:{}),canManage:mutable(s),canSignSponsor:sponsorMutable(s),investments:Object.keys(specs).filter(k=>k!=='services').map(k=>investmentView(s,m,k)),sponsor:contract?{...contract,expiresSeason:yr(day)}:null,sponsors:commercial?commercial.offers:sponsorPlans(s).map(plan=>offer(plan,m.reputation,s)),recentInvestments:c.events.filter(e=>e.kind==='investment').slice(-5).reverse(),trainingBonus:trainingPoints(s,m.levels.training)*10+m.levels.coach*10,injuryReduction:(m.levels.medical-1)+m.levels.physio*2,academyBonus:(m.levels.academy-1)*2,scoutingLevel:m.levels.scout};}
return Object.freeze({VERSION,fundingSchedule,fundingDue,fundingLeft,fundingOffer,communityReport,partnerGate,stadiumTerms,matchAttendance,campusLevels,campusQuote,campusUpkeep,fanProfile,fanResult,sportingReputation,globalEconomy:ECON,academyCost,academyUpkeep,commercialBaseline,spendable,upkeepSchedule,pendingUpkeep,leagueTicket,trainingPolicy,trainingLimit,trainingPoints,facilityPreview,ticketRevenue,stadiumProjection,visibleLevel,ruleOf3Boundary,ruleOf3Edition,servicesEdition,serviceReceipt,attendanceEdition,attendanceBoundary,attendanceReceipt,ensureSponsor,advancedBoundary,coachRate,boundary,enable,command,advance,validate,finance,view});
});
