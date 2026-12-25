'use strict';
const rows=[];
function add(key,title,group,desc,input,aux,expected,run,note,auxLabel='추가 입력값'){rows.push({key,title,group,desc,input,aux,expected,run,note,auxLabel})}
const lines=s=>s.replace(/\r\n?/g,'\n').split('\n'), present=s=>lines(s).filter(x=>x.trim()), n=(s,min,max)=>{const v=Number(s);if(!s.trim()||!Number.isInteger(v)||v<min||v>max)throw Error(min+'~'+max+' 사이 정수를 입력하세요.');return v}, need=s=>{if(!s.trim())throw Error('입력값이 필요합니다.');return s}, alphabet='abcdefghijklmnopqrstuvwxyz';
const csvParse=(s,sep=',')=>{let out=[],r=[],v='',quoted=false,after=false;const end=()=>{r.push(v);out.push(r);r=[];v='';after=false};for(let i=0;i<s.length;i++){let c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else{quoted=false;after=true}}else v+=c;continue}if(c===sep){r.push(v);v='';after=false}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;end()}else if(c==='"'&&!v&&!after)quoted=true;else if(after)throw Error('닫힌 인용부호 뒤에 잘못된 문자가 있습니다.');else if(c==='"')throw Error('인용부호 형식을 확인하세요.');else v+=c}if(quoted)throw Error('닫히지 않은 인용부호가 있습니다.');if(v||r.length||after)end();return out}
const csvQuote=s=>{s=String(s??'');return /[",\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s}, csvOut=rows=>rows.map(r=>r.map(csvQuote).join(',')).join('\n');
const table=s=>{const r=csvParse(s.replace(/^\uFEFF/,''));if(!r.length||r.some(x=>x.length!==r[0].length))throw Error('열 수가 일정한 CSV 데이터를 입력하세요.');return r}
const words=s=>s.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
add('dedup-lines','중복 줄 제거','텍스트','같은 줄을 처음 나온 순서대로 한 번만 남깁니다.','사과\n배\n사과\n포도','','사과\n배\n포도',s=>[...new Set(lines(s))].join('\n'),'대소문자와 공백이 다르면 별도 항목으로 유지합니다.');
add('sort-lines','가나다·알파벳 줄 정렬','텍스트','줄 단위 목록을 한국어 정렬 규칙으로 오름차순 정리합니다.','다\n가\n나','','가\n나\n다',s=>lines(s).sort((a,b)=>a.localeCompare(b,'ko',{numeric:true})).join('\n'),'숫자가 들어간 항목은 숫자 정렬 옵션을 사용합니다. 같은 키의 순서는 유지됩니다.');
add('reverse-lines','줄 순서 뒤집기','텍스트','목록을 마지막 줄부터 역순으로 재배열합니다.','첫째\n둘째\n셋째','','셋째\n둘째\n첫째',s=>lines(s).reverse().join('\n'),'한 줄 안의 글자 순서는 그대로 보존합니다.');
add('number-lines','목록 줄 번호 붙이기','텍스트','정해진 시작 번호부터 각 줄에 번호와 점을 붙입니다.','입구 확인\n상품 준비\n포장','5','5. 입구 확인\n6. 상품 준비\n7. 포장',(s,p)=>{let i=n(p,0,999999);return lines(s).map(x=>i+++'. '+x).join('\n')},'빈 줄에도 번호가 붙습니다. 시작 번호는 0 이상 정수입니다.','시작 번호');
add('strip-numbering','목록 번호 제거','텍스트','줄 앞의 숫자와 점·괄호 형식 목록 번호를 제거합니다.','1. 사과\n2) 배\n3. 포도','','사과\n배\n포도',s=>lines(s).map(x=>x.replace(/^\s*\d+[.)]\s+/,'')).join('\n'),'숫자 뒤 공백까지 있는 목록 번호만 제거합니다.');
add('trim-spaces','줄 앞뒤 공백 정리','텍스트','각 줄의 시작·끝 공백만 지워 들여쓰기 없는 목록으로 만듭니다.','  사과  \n 배 ','','사과\n배',s=>lines(s).map(x=>x.trim()).join('\n'),'문장 내부의 공백과 줄바꿈은 유지합니다.');
add('blank-lines','빈 줄 제거','텍스트','내용 없는 줄만 제거하여 문서의 빈 공간을 줄입니다.','사과\n\n  \n배','','사과\n배',s=>present(s).join('\n'),'공백만 있는 줄도 제거합니다. 내용이 있는 줄의 앞뒤 공백은 그대로입니다.');
add('replace-text','문자열 일괄 바꾸기','텍스트','찾을 문자와 바꿀 문자를 구분해 같은 문자열을 한꺼번에 바꿉니다.','빨간 사과, 빨간 꽃','빨간\n파란','파란 사과, 파란 꽃',(s,p)=>{const [a,...b]=lines(p);if(!a)throw Error('찾을 문자를 첫 줄에 입력하세요.');return s.split(a).join(b.join('\n'))},'정규식이 아닌 글자 그대로 찾습니다. 두 번째 줄을 비우면 삭제합니다.','첫 줄: 찾을 문자 / 다음 줄: 바꿀 문자');
add('literal-find','문자열 등장 횟수 찾기','텍스트','특정 문자열이 몇 번 나오는지와 첫 위치를 확인합니다.','가나다 가나 가나다','가나','3회\n첫 위치: 1',(s,p)=>{need(p);const i=s.indexOf(p),v=s.split(p).length-1;return v+'회\n첫 위치: '+(i<0?'없음':i+1)},'겹치는 문자열은 중복해 세지 않습니다. 위치는 UTF-16 문자열 기준입니다.','찾을 문자열');
add('line-compare','두 목록 차이 비교','텍스트','두 줄 목록에서 양쪽에 있는 항목과 한쪽에만 있는 항목을 비교합니다.','사과\n배\n포도','배\n복숭아','공통\n배\n\n첫 목록에만\n사과\n포도\n\n두 번째에만\n복숭아',(s,p)=>{let a=[...new Set(present(s))],b=[...new Set(present(p))],as=new Set(a),bs=new Set(b);return '공통\n'+a.filter(x=>bs.has(x)).join('\n')+'\n\n첫 목록에만\n'+a.filter(x=>!bs.has(x)).join('\n')+'\n\n두 번째에만\n'+b.filter(x=>!as.has(x)).join('\n')},'줄 순서 차이는 무시하고 정확히 일치하는 항목을 비교합니다.','비교할 두 번째 목록');
add('word-frequency','단어 빈도 분석기','텍스트','문자·숫자 단위로 토큰을 나누고 많이 나온 낱말을 정리합니다.','사과 사과 배 포도 배','','사과\t2\n배\t2\n포도\t1',s=>{const m=new Map();for(const w of words(s.toLowerCase()))m.set(w,(m.get(w)||0)+1);return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(([x,k])=>x+'\t'+k).join('\n')},'한국어 형태소 분석은 하지 않습니다. 띄어쓰기와 구두점 기준 토큰 집계입니다.');
add('extract-email','이메일 주소 추출기','텍스트','긴 텍스트에서 일반적인 이메일 형태의 주소만 뽑습니다.','문의: hello@example.com / test@example.org','','hello@example.com\ntest@example.org',s=>[...new Set(s.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)||[])].join('\n'),'주소의 실제 존재 여부와 모든 국제화 주소를 검증하지 않습니다. 개인정보는 권한 있는 경우에만 처리하세요.');
add('extract-url','웹 주소 추출기','텍스트','문서 안의 http·https 링크를 골라 한 줄씩 정리합니다.','안내 https://example.com/a, 참고 https://example.org/','','https://example.com/a\nhttps://example.org/',s=>[...new Set((s.match(/https?:\/\/[^\s<>"']+/giu)||[]).map(x=>x.replace(/[,.!?;:)]+$/,'')))].join('\n'),'문장 끝의 일부 문장부호를 제거합니다. 링크에 접속하지 않으며 주소 자체를 검증하지 않습니다.');
add('extract-number','문장 속 숫자 추출기','텍스트','정수와 소수, 음수 형태의 숫자를 문장에서 찾습니다.','온도 -3.5, 개수 27, 가격 1200','','-3.5\n27\n1200',s=>(s.match(/[-+]?(?:\d+(?:\.\d+)?|\.\d+)/g)||[]).join('\n'),'천 단위 쉼표, 지수 표기, 통화 단위는 별도 해석하지 않습니다.');
add('case-convert','영문 대소문자 변환','텍스트','한 입력에서 대문자와 소문자 변환 결과를 함께 확인합니다.','Hello Coffee','','UPPERCASE\nHELLO COFFEE\n\nlowercase\nhello coffee',s=>'UPPERCASE\n'+s.toUpperCase()+'\n\nlowercase\n'+s.toLowerCase(),'한국어처럼 대소문자 구분이 없는 글자에는 변화가 없습니다.');
add('title-case','영문 제목 첫 글자 변환','텍스트','영문 단어의 첫 글자를 대문자로 바꾸어 제목 초안을 만듭니다.','online document tools','','Online Document Tools',s=>s.toLowerCase().replace(/\b[a-z]/g,x=>x.toUpperCase()),'영문 편집 규칙에 따른 관사·고유명사 예외는 처리하지 않습니다.');
add('name-convert','camel·snake·kebab 이름 변환','개발','영문 변수명과 파일명 스타일을 서로 비교합니다.','OrderTotal Price','','camelCase: orderTotalPrice\nsnake_case: order_total_price\nkebab-case: order-total-price\nPascalCase: OrderTotalPrice',s=>{const a=s.replace(/([a-z0-9])([A-Z])/g,'$1 $2').match(/[A-Za-z0-9]+/g)||[];if(!a.length)throw Error('영문 또는 숫자 이름을 입력하세요.');const w=a.map(x=>x.toLowerCase()),cap=x=>x[0].toUpperCase()+x.slice(1);return 'camelCase: '+w[0]+w.slice(1).map(cap).join('')+'\nsnake_case: '+w.join('_')+'\nkebab-case: '+w.join('-')+'\nPascalCase: '+w.map(cap).join('')},'약어·숫자로 시작하는 이름의 프로그래밍 언어별 유효성은 별도로 확인합니다.');
add('hangul-initial','한글 초성 추출기','텍스트','완성형 한글 음절에서 첫소리를 추출해 초성 목록을 만듭니다.','사과 바나나','','ㅅㄱ ㅂㄴㄴ',s=>[...s].map(c=>{let k=c.charCodeAt(0)-0xac00;return k>=0&&k<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(k/588)]:c}).join(''),'완성형 한글 기준이며 한글 이외의 문자는 그대로 유지합니다.');
add('unicode-normalize','유니코드 정규화 비교','개발','같아 보이는 문자 조합을 NFC와 NFD 형태로 비교합니다.','Cafe\u0301','','NFC: Café\nNFD: Café',s=>'NFC: '+s.normalize('NFC')+'\nNFD: '+s.normalize('NFD'),'정규화는 문자 표준화이며 번역이나 철자 교정은 하지 않습니다.');
add('utf8-hex','UTF-8 16진수 변환','개발','텍스트를 UTF-8 바이트의 16진수로 표시합니다.','A가','','41 EA B0 80',s=>Array.from(new TextEncoder().encode(s),x=>x.toString(16).padStart(2,'0').toUpperCase()).join(' '),'문자 인코딩 예시 도구입니다. 암호화하지 않습니다.');
add('hex-utf8','16진수 UTF-8 디코더','개발','16진수 바이트를 유효한 UTF-8 텍스트로 복원합니다.','41 EA B0 80','','A가',s=>{const x=s.replace(/\s/g,'');if(!/^(?:[0-9a-f]{2})*$/i.test(x))throw Error('두 자리 16진수 바이트를 입력하세요.');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(x.match(/../g)||[],x=>parseInt(x,16)))},'잘못된 UTF-8이나 홀수 길이의 16진수는 오류로 안내합니다.');
add('url-codec','URL 인코딩·디코딩','개발','주소의 개별 구성 요소를 퍼센트 인코딩하거나 복원합니다.','한 글 &','encode','%ED%95%9C%20%EA%B8%80%20%26',(s,p)=>p.trim()==='decode'?decodeURIComponent(s):p.trim()==='encode'?encodeURIComponent(s):(()=>{throw Error('encode 또는 decode를 입력하세요.')})(),'전체 주소가 아니라 개별 매개변수 값을 입력하세요. + 문자는 자동 공백 변환하지 않습니다.','encode 또는 decode');
add('base64-codec','텍스트 Base64 변환','개발','UTF-8 텍스트와 Base64 표현을 상호 변환합니다.','한글','encode','7ZWc6riA',(s,p)=>{if(p.trim()==='encode')return btoa(Array.from(new TextEncoder().encode(s),x=>String.fromCharCode(x)).join(''));if(p.trim()==='decode')return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),x=>x.charCodeAt(0)));throw Error('encode 또는 decode를 입력하세요.')},'Base64는 암호화가 아닙니다. 비밀번호나 비밀 키를 입력하지 마세요.','encode 또는 decode');
add('json-format','JSON 형식 정리 및 검사','개발','JSON 문법을 검사하고 보기 좋은 들여쓰기로 정리합니다.','{"name":"사과","quantity":3}','','{\n  "name": "사과",\n  "quantity": 3\n}',s=>JSON.stringify(JSON.parse(s),null,2),'표준 JSON만 처리합니다. 자바스크립트 주석이나 끝 쉼표는 허용하지 않습니다.');
add('csv-to-json','CSV를 JSON으로 바꾸기','개발','첫 행을 열 이름으로 사용하여 CSV 표를 JSON 배열로 변환합니다.','이름,수량\n사과,3','','[\n  {\n    "이름": "사과",\n    "수량": "3"\n  }\n]',s=>{const [head,...body]=table(s);if(new Set(head).size!==head.length||head.some(x=>!x))throw Error('열 이름이 비어 있거나 중복되었습니다.');return JSON.stringify(body.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]]))),null,2)},'값은 문자열로 보존하며 첫 행의 열 이름은 중복될 수 없습니다.');
add('json-to-csv','JSON 배열을 CSV로 바꾸기','개발','객체 배열의 키를 모아 표 형태 CSV를 생성합니다.','[{"이름":"사과","수량":3},{"이름":"배","수량":2}]','','이름,수량\n사과,3\n배,2',s=>{const arr=JSON.parse(s);if(!Array.isArray(arr)||!arr.length||arr.some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('객체 배열을 입력하세요.');const keys=[...new Set(arr.flatMap(Object.keys))];return csvOut([keys,...arr.map(o=>keys.map(k=>typeof o[k]==='object'&&o[k]!==null?JSON.stringify(o[k]):o[k]??''))])},'중첩 객체는 JSON 문자열로 넣습니다. 스프레드시트로 열 때 수식처럼 해석되는 셀은 확인하세요.');
add('tsv-to-csv','탭 구분 표를 CSV로 변환','개발','스프레드시트에서 복사한 탭 구분 데이터를 쉼표 구분 파일로 변환합니다.','이름\t금액\n사과\t1200','','이름,금액\n사과,1200',s=>csvOut(csvParse(s,'\t')),'셀에 쉼표·따옴표가 있으면 CSV의 인용부호 형식으로 출력합니다.');
add('html-escape','HTML 특수문자 이스케이프','개발','태그처럼 보이는 텍스트를 HTML에 표시할 수 있게 특수문자를 바꿉니다.','<b>안녕 & 반가워</b>','','&lt;b&gt;안녕 &amp; 반가워&lt;/b&gt;',s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'),'텍스트 표시를 위한 변환입니다. URL·스크립트·속성의 모든 보안 문제를 해결하지는 않습니다.');
add('query-builder','URL 쿼리 파라미터 만들기','개발','키=값 목록을 URL 검색 문자열로 변환합니다.','q=한글\npage=2','https://example.com/search','https://example.com/search?q=%ED%95%9C%EA%B8%80&page=2',(s,p)=>{const url=new URL(p);if(!/^https?:$/.test(url.protocol))throw Error('HTTP(S) 주소를 입력하세요.');for(const x of present(s)){const i=x.indexOf('=');if(i<=0)throw Error('각 줄에 키=값을 입력하세요.');url.searchParams.append(x.slice(0,i),x.slice(i+1))}return url.href},'생성만 하며 주소를 열지 않습니다. 개인 토큰이나 비밀번호를 쿼리에 넣지 마세요.','기본 URL');
add('query-parser','URL 쿼리 파라미터 분석','개발','URL의 검색 매개변수를 키와 값으로 나누어 읽습니다.','https://example.com/search?q=%ED%95%9C%EA%B8%80&page=2','','q = 한글\npage = 2',s=>{const u=new URL(s);return [...u.searchParams].map(([k,v])=>k+' = '+v).join('\n')},'동일 키가 여러 번 있으면 순서대로 모두 표시합니다. 네트워크 요청은 보내지 않습니다.');
add('uuid-list','UUID v4 목록 생성','생성','지정한 개수만큼 브라우저의 난수 기능으로 UUID v4를 생성합니다.','3','',null,s=>Array.from({length:n(s,1,100)},()=>crypto.randomUUID()).join('\n'),'HTTPS 환경의 randomUUID를 사용합니다. 매번 결과는 달라지며 절대적인 중복 방지를 보장하지는 않습니다.');
add('sha256-text','텍스트 SHA-256 체크섬','개발','입력 텍스트의 SHA-256 지문을 생성해 같은 문자열인지 비교할 수 있습니다.','abc','','ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join(''),'UTF-8 텍스트 기준입니다. 암호화·서명·비밀번호 저장 도구가 아닙니다.');
add('unix-time','Unix 시간 UTC·한국시간 변환','개발','Unix 초 단위 타임스탬프를 UTC와 한국시간으로 표시합니다.','0','','UTC: 1970-01-01T00:00:00.000Z\nKST: 1970-01-01 09:00:00',s=>{const t=n(s,-62135596800,253402264799),d=new Date(t*1000),k=new Date((t+9*3600)*1000);return 'UTC: '+d.toISOString()+'\nKST: '+k.toISOString().slice(0,19).replace('T',' ')},'한국시간은 UTC+09:00의 고정 오프셋으로 표시합니다. 역사적 시간대 변화는 반영하지 않습니다.');
add('rgb-hex','RGB 색상 HEX 변환기','이미지','RGB 채널 값을 HEX 색상 코드로 바꿉니다.','255, 128, 0','','#FF8000',s=>{const a=s.split(',');if(a.length!==3)throw Error('R,G,B 세 값을 쉼표로 구분하세요.');return '#'+a.map(x=>n(x,0,255).toString(16).padStart(2,'0')).join('').toUpperCase()},'각 채널은 0~255 범위입니다. 알파 채널과 색상 프로파일은 포함하지 않습니다.');
add('hex-rgb','HEX 색상 RGB 변환기','이미지','HEX 코드를 RGB 채널 세 값으로 변환합니다.','#1A80FF','','26, 128, 255',s=>{let x=s.trim().replace(/^#/,'');if(!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(x))throw Error('3자리 또는 6자리 HEX 코드를 입력하세요.');if(x.length===3)x=[...x].map(y=>y+y).join('');return x.match(/../g).map(x=>parseInt(x,16)).join(', ')},'3자리 축약 표기도 처리하지만 투명도 채널은 제외합니다.');
add('css-gradient','CSS 선형 그라데이션 만들기','개발','방향과 색상 두 개로 복사 가능한 CSS 그라데이션을 만듭니다.','#4F46E5\n#EC4899','135','background: linear-gradient(135deg, #4F46E5, #EC4899);',(s,p)=>{const a=present(s).map(x=>x.trim());if(a.length!==2||a.some(x=>!/^#[a-f0-9]{6}$/i.test(x)))throw Error('6자리 HEX 색상 코드 두 개를 입력하세요.');return 'background: linear-gradient('+n(p,0,360)+'deg, '+a.join(', ')+');'},'CSS 속성 문장만 생성합니다. 기존 스타일에 맞춰 적용한 후 시각적으로 확인하세요.','각도 (도)');
add('css-shadow','CSS 박스 그림자 생성기','개발','이동 거리, 흐림, 퍼짐, 투명도에 맞춘 CSS 그림자를 생성합니다.','0, 4, 12, 0, 25','','box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.25);',s=>{const a=s.split(',');if(a.length!==5)throw Error('x,y,blur,spread,opacity 순서로 입력하세요.');let [x,y,b,sp,o]=a.map((x,i)=>n(x,i===2||i===4?0:-500,i===4?100:500));return 'box-shadow: '+[x,y,b,sp].map(x=>x+'px').join(' ')+' rgba(0, 0, 0, '+o/100+');'},'검정색 그림자 기준이며 입력 순서는 x, y, blur, spread, 불투명도 %입니다.');
add('markdown-table','Markdown 표 생성기','생성','CSV 표를 Markdown 표 문법으로 바꿉니다.','품목,개수\n사과,3','','| 품목 | 개수 |\n| --- | --- |\n| 사과 | 3 |',s=>{const r=table(s),cell=x=>x.replace(/\|/g,'\\|').replace(/\r?\n/g,'<br>'),line=r=>'| '+r.map(cell).join(' | ')+' |';return [line(r[0]),line(r[0].map(()=> '---')),...r.slice(1).map(line)].join('\n')},'첫 행은 제목입니다. 줄바꿈이 있는 셀은 HTML 줄바꿈 표기로 바뀝니다.');
add('markdown-checklist','Markdown 체크리스트 생성','생성','한 줄씩 적은 할 일을 체크박스 형식 목록으로 바꿉니다.','우유 사기\n서류 확인','','- [ ] 우유 사기\n- [ ] 서류 확인',s=>present(s).map(x=>'- [ ] '+x.trim()).join('\n'),'Markdown 편집기마다 체크박스 렌더링 기능이 다를 수 있습니다.');
add('filename-clean','파일명 금지문자 정리','텍스트','흔히 파일명에 사용할 수 없는 문자를 밑줄로 바꾸고 빈 이름을 확인합니다.','2027:계획?.txt\n사진/여행.jpg','','2027_계획_.txt\n사진_여행.jpg',s=>present(s).map(x=>{let y=x.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/,'');if(/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(y))y='_'+y;return y||'untitled'}).join('\n'),'일반적인 Windows 금지문자·예약어를 정리하지만 길이·파일 충돌은 자동 확인하지 않습니다.');
add('extension-list','파일 확장자 목록 분류','텍스트','파일 이름 목록을 확장자별로 집계해 정리합니다.','photo.jpg\nplan.pdf\ncover.JPG\nREADME','','jpg: 2\npdf: 1\n(없음): 1',s=>{const a=new Map();for(const x of present(s)){const k=x.trim().match(/[^/\\.]+\.([^./\\]+)$/)?.[1]?.toLowerCase()||'(없음)';a.set(k,(a.get(k)||0)+1)}return [...a].map(([x,c])=>x+': '+c).join('\n')},'파일명만 분석하며 실제 파일 형식을 판별하지 않습니다.');
add('url-slug','페이지 주소 슬러그 생성','개발','제목에서 공백과 구두점을 정리하여 URL 경로에 쓸 문자열을 만듭니다.','Hello, World! 계산 도구','','hello-world-계산-도구',s=>s.normalize('NFC').toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,''),'한글은 보존합니다. 서버별 주소 규칙과 중복 여부는 확인하세요.');
add('chunk-list','목록 일정 개수씩 나누기','텍스트','항목 순서를 유지한 채 정해진 개수로 묶어 출력합니다.','A\nB\nC\nD\nE','2','묶음 1\nA\nB\n\n묶음 2\nC\nD\n\n묶음 3\nE',(s,p)=>{let a=present(s),k=n(p,1,10000),groups=[];for(let i=0;i<a.length;i+=k)groups.push('묶음 '+(groups.length+1)+'\n'+a.slice(i,i+k).join('\n'));return groups.join('\n\n')},'빈 줄은 제외하며 추첨이나 무작위 팀 나누기와 다르게 입력 순서를 유지합니다.','묶음당 항목 수');
add('number-sequence','일정 간격 숫자 목록 생성','생성','시작값·끝값·간격으로 숫자 목록을 만듭니다.','10, 25, 5','','10\n15\n20\n25',s=>{const a=s.split(',');if(a.length!==3)throw Error('시작,끝,간격을 입력하세요.');let [x,z,k]=a.map(v=>n(v,-1e8,1e8));if(!k||Math.sign(z-x)&&Math.sign(z-x)!==Math.sign(k))throw Error('간격의 방향과 크기를 확인하세요.');const c=Math.floor((z-x)/k)+1;if(c>10000)throw Error('최대 10,000개까지 생성합니다.');return Array.from({length:c},(_,i)=>x+i*k).join('\n')},'정수만 처리하며 최대 10,000개를 생성합니다.');
add('repeat-text','텍스트 반복 생성','생성','입력 문장을 지정한 횟수만큼 줄 단위로 반복합니다.','연습 문장','3','연습 문장\n연습 문장\n연습 문장',(s,p)=>{let k=n(p,1,1000);if(s.length*k>300000)throw Error('결과가 너무 큽니다.');return Array(k).fill(s).join('\n')},'최대 1,000회이며 지나치게 긴 결과는 제한합니다.','반복 횟수');
add('chapter-time','영상 챕터 타임코드 정리','텍스트','초 단위 시간과 제목을 영상 챕터용 시간표로 바꿉니다.','0|인트로\n75|준비물\n3605|정리','','0:00 인트로\n1:15 준비물\n1:00:05 정리',s=>present(s).map(x=>{let i=x.indexOf('|');if(i<1)throw Error('초|제목 형식으로 입력하세요.');let sec=n(x.slice(0,i),0,1e7),h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,t=String(sec%60).padStart(2,'0');return (h?h+':'+String(m).padStart(2,'0'):m)+':'+t+' '+x.slice(i+1)}).join('\n'),'입력 순서대로 표시합니다. 각 플랫폼의 챕터 길이와 시작 시간 규칙은 직접 확인하세요.');
add('list-to-columns','목록을 열 단위 표로 변환','텍스트','한 줄 항목을 정해진 열 수로 배치하여 스프레드시트에 붙여 넣기 좋게 만듭니다.','A\nB\nC\nD\nE','3','A\tB\tC\nD\tE\t',(s,p)=>{let a=present(s),k=n(p,1,100),r=[];for(let i=0;i<a.length;i+=k){let row=a.slice(i,i+k);while(row.length<k)row.push('');r.push(row.join('\t'))}return r.join('\n')},'출력은 탭으로 구분된 표입니다. 마지막 줄의 빈 셀을 유지합니다.','표의 열 수');
add('vcard-create','연락처 vCard 파일 만들기','생성','이름·전화·이메일로 가져올 수 있는 연락처 텍스트를 작성합니다.','홍길동\n010-0000-0000\nhello@example.com','','BEGIN:VCARD\nVERSION:3.0\nFN:홍길동\nN:홍길동;;;;\nTEL:010-0000-0000\nEMAIL:hello@example.com\nEND:VCARD',s=>{let [name,tel,email]=lines(s);need(name);let esc=x=>String(x||'').replaceAll('\\','\\\\').replace(/[,;]/g,x=>'\\'+x).replace(/\n/g,'\\n');return ['BEGIN:VCARD','VERSION:3.0','FN:'+esc(name),'N:'+esc(name)+';;;;',tel?'TEL:'+esc(tel):'',email?'EMAIL:'+esc(email):'','END:VCARD'].filter(Boolean).join('\n')},'첫 줄 이름, 둘째 전화, 셋째 이메일입니다. 동의 없이 다른 사람의 개인정보를 공유하지 마세요.');
add('ics-event','일정 ICS 파일 만들기','생성','UTC 시작·종료 시각과 제목으로 캘린더 일정 파일을 생성합니다.','팀 회의\n2027-01-15T01:00:00Z\n2027-01-15T02:00:00Z','',null,s=>{let [title,start,end]=lines(s);need(title);const stamp=x=>{if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x||'')||!Number.isFinite(Date.parse(x))||new Date(x).toISOString().replace('.000','')!==x)throw Error('UTC 시각 형식 YYYY-MM-DDTHH:mm:ssZ를 사용하세요.');return x.replace(/[-:]/g,'')};let a=stamp(start),b=stamp(end);if(b<=a)throw Error('종료는 시작보다 나중이어야 합니다.');let t=new Date().toISOString().replace(/[-:]|\.\d{3}/g,'');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ToolMoa24//Event//KO','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@toolmoa24.com','DTSTAMP:'+t,'DTSTART:'+a,'DTEND:'+b,'SUMMARY:'+title.replaceAll('\\','\\\\').replace(/[,;]/g,x=>'\\'+x),'END:VEVENT','END:VCALENDAR'].join('\r\n')},'첫 줄 제목, 둘째 UTC 시작, 셋째 UTC 종료입니다. 한국시간 오전 10시는 UTC 01:00입니다. 가져오기 전 날짜를 확인하세요.');
add('line-wrap','긴 문장 줄 길이 제한','텍스트','공백 없이 길어진 문장을 지정 문자 수 단위로 줄바꿈합니다.','ABCDEFGHIJ','4','ABCD\nEFGH\nIJ',(s,p)=>{let len=n(p,1,1000);return lines(s).map(x=>{let a=[...x],r=[];for(let i=0;i<a.length;i+=len)r.push(a.slice(i,i+len).join(''));return r.join('\n')}).join('\n')},'유니코드 코드포인트 기준입니다. 복합 이모지는 하나의 시각 문자와 다를 수 있고 단어 경계는 보장하지 않습니다.','한 줄의 최대 코드포인트 수');
if(typeof module!=='undefined')module.exports=rows;


if(typeof document!=='undefined'){
(()=>{const config=rows.find(x=>x.key===document.body.dataset.tool);if(!config)return;const frm=document.getElementById('toolForm'),input=document.getElementById('input'),arg=document.getElementById('arg'),out=document.getElementById('output'),msg=document.getElementById('msg'),copy=document.getElementById('copy'),download=document.getElementById('download');let serial=0;
// Remember only this tool ID (never input or output).
try{const key='toolmoa24.recent.v1',path='/'+config.key,old=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([path,...(Array.isArray(old)?old.filter(x=>x!==path&&typeof x==='string'):[])].slice(0,8)))}catch{}
const clear=document.createElement('button');
clear.type='button';clear.className='secondary';clear.textContent='입력 비우기';
const submitActions=frm.querySelector('.actions');submitActions.append(clear);
const sizeHint=document.createElement('span');sizeHint.className='help';sizeHint.textContent='Ctrl/⌘ + Enter로 실행';
submitActions.after(sizeHint);
function invalidate(message='입력값이 바뀌었습니다. 실행을 눌러 결과를 갱신하세요.'){
 serial++;out.value='';copy.disabled=download.disabled=true;msg.textContent=message;
}
const finish=v=>{out.value=v;copy.disabled=download.disabled=!v;msg.textContent=v?'처리했습니다. 결과 '+Array.from(v).length.toLocaleString('ko-KR')+'자입니다.':'결과가 비어 있습니다.'};
async function run(){
 const id=++serial;msg.textContent='처리 중';out.value='';copy.disabled=download.disabled=true;
 try{if(!frm.reportValidity())return;if(input.value.length>150000||(arg?.value.length||0)>150000)throw Error('입력은 최대 15만 자입니다.');
 const res=await config.run(input.value,arg?.value||'');if(id!==serial)return;
 if(typeof res!=='string'||res.length>500000)throw Error('결과가 너무 큽니다. 입력을 줄여 주세요.');finish(res)}
 catch(e){if(id===serial)msg.textContent='입력 확인: '+(e.message||'형식을 확인해 주세요.')}
}
input.addEventListener('input',()=>invalidate());arg?.addEventListener('input',()=>invalidate());
clear.onclick=()=>{input.value='';if(arg)arg.value='';invalidate('입력과 결과를 비웠습니다.');input.focus()};
frm.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();frm.requestSubmit()}});
frm.addEventListener('submit',e=>{e.preventDefault();run()});
frm.addEventListener('reset',()=>{invalidate('예시를 복원합니다.');setTimeout(run,0)});
copy.onclick=async()=>{if(!out.value||copy.disabled)return;try{await navigator.clipboard.writeText(out.value);msg.textContent='복사했습니다.'}catch{out.focus();out.select();msg.textContent='결과를 선택했습니다. 복사 단축키를 이용하세요.'}};
download.onclick=()=>{
 if(!out.value||download.disabled)return;
 const ext=({'ics-event':'ics','vcard-create':'vcf','json-format':'json','csv-to-json':'json','json-to-csv':'csv','tsv-to-csv':'csv','markdown-table':'md','markdown-checklist':'md','list-to-columns':'tsv'})[config.key]||'txt';
 const mime=({ics:'text/calendar',vcf:'text/vcard',json:'application/json',csv:'text/csv',md:'text/markdown',tsv:'text/tab-separated-values'})[ext]||'text/plain';
 const value=(ext==='vcf'?out.value.replace(/\r?\n/g,'\r\n')+'\r\n':out.value)+(ext==='ics'?'\r\n':'');
 const blob=new Blob([value],{type:mime+';charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=config.key+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};run()
})();
}
;(function setup(cfg) {
  if(typeof document==='undefined'||typeof location==='undefined'||location.origin!==cfg.origin) return;
  const canonicalNode=document.querySelector('link[rel="canonical"]');
  if(!canonicalNode) return;
  const actual=location.pathname.replace(/^\/|\/$/g,'').replace(/\.html$/,'');
  if(!Object.hasOwn(cfg.titles,actual)||canonicalNode.href!==cfg.origin+'/'+actual) return;
  const canonical=canonicalNode.href;
  if(!location.search&&!location.hash&&!document.querySelector('script[src*="pagead/js/adsbygoogle.js"]')){
    const ad=document.createElement('script');ad.async=true;ad.crossOrigin='anonymous';ad.referrerPolicy='no-referrer';ad.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+cfg.publisher;document.head.append(ad);
  }
  const main=document.querySelector('main'),footer=document.querySelector('footer div')||document.querySelector('footer');
  if(!main||!footer||document.getElementById('moaStatsPrompt'))return;
  const key=cfg.brand+'-visit-stats-v1';
  let frame=null;
  const panel=document.createElement('aside');panel.className='panel';panel.id='moaStatsPrompt';panel.hidden=true;panel.setAttribute('aria-labelledby','moaStatsTitle');
  const h=document.createElement('h2');h.id='moaStatsTitle';h.textContent='방문 통계 쿠키';
  const p=document.createElement('p');p.textContent='동의하면 Google 애널리틱스로 페이지 방문을 집계합니다. '+cfg.mode+'는 방문 통계에 포함하지 않습니다. 거절해도 기능은 그대로 이용할 수 있습니다. 광고 쿠키와는 별도입니다.';
  const actions=document.createElement('div');actions.className='actions';
  function button(label){const x=document.createElement('button');x.type='button';x.className='secondary';x.textContent=label;return x;}
  const no=button('거절'),yes=button('동의'),settings=button('통계 쿠키 설정');
  settings.setAttribute('aria-controls',panel.id);settings.setAttribute('aria-expanded','false');
  actions.append(no,yes);panel.append(h,p,actions);main.append(panel);footer.append(settings);
  function saved(){try{return localStorage.getItem(key)}catch{return null}}
  function show(open){panel.hidden=!open;settings.setAttribute('aria-expanded',String(open));}
  function start(){
    if(frame)return;
    frame=document.createElement('iframe');frame.hidden=true;frame.title='페이지 방문 통계';frame.referrerPolicy='no-referrer';frame.dataset.canonical=canonical;frame.dataset.statsAllowed='yes';frame.src='/moa-visit';document.body.append(frame);
  }
  function stop(){
    if(frame){try{frame.contentWindow['ga-disable-'+cfg.id]=true}catch{}frame.remove();frame=null}
    try{for(const name of ['_ga','_ga_'+cfg.id.slice(2)])document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'}catch{}
  }
  function apply(choice){
    const accepted=choice==='yes',declined=choice==='no';yes.setAttribute('aria-pressed',String(accepted));no.setAttribute('aria-pressed',String(declined));settings.textContent='통계 쿠키 설정'+(accepted?' · 동의':declined?' · 거절':'');show(!accepted&&!declined);
    if(accepted)start();else if(frame||declined)stop();
  }
  function choose(choice){try{localStorage.setItem(key,choice)}catch{}apply(choice);settings.focus();}
  yes.onclick=()=>choose('yes');no.onclick=()=>choose('no');
  settings.onclick=()=>{show(true);no.focus();};
  addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(saved())});
  addEventListener('pageshow',e=>{if(e.persisted)apply(saved())});
  apply(saved());
})({"id":"G-1CV1XVZ0NC","brand":"도구모아24","mode":"입력 문서, 파일, 변환 결과","origin":"https://toolmoa24.com","publisher":"ca-pub-9264947296424606","titles":{"html-escape":"HTML 특수문자 이스케이프 | 도구모아24","extract-url":"웹 주소 추출기 | 도구모아24","hex-utf8":"16진수 UTF-8 디코더 | 도구모아24","json-format":"JSON 형식 정리 및 검사 | 도구모아24","strip-numbering":"목록 번호 제거 | 도구모아24","list-to-columns":"목록을 열 단위 표로 변환 | 도구모아24","chunk-list":"목록 일정 개수씩 나누기 | 도구모아24","replace-text":"문자열 일괄 바꾸기 | 도구모아24","number-sequence":"일정 간격 숫자 목록 생성 | 도구모아24","blank-lines":"빈 줄 제거 | 도구모아24","hangul-initial":"한글 초성 추출기 | 도구모아24","trim-spaces":"줄 앞뒤 공백 정리 | 도구모아24","extract-email":"이메일 주소 추출기 | 도구모아24","repeat-text":"텍스트 반복 생성 | 도구모아24","query-builder":"URL 쿼리 파라미터 만들기 | 도구모아24","line-compare":"두 목록 차이 비교 | 도구모아24","sha256-text":"텍스트 SHA-256 체크섬 | 도구모아24","literal-find":"문자열 등장 횟수 찾기 | 도구모아24","css-shadow":"CSS 박스 그림자 생성기 | 도구모아24","tsv-to-csv":"탭 구분 표를 CSV로 변환 | 도구모아24","json-to-csv":"JSON 배열을 CSV로 바꾸기 | 도구모아24","case-convert":"영문 대소문자 변환 | 도구모아24","vcard-create":"연락처 vCard 파일 만들기 | 도구모아24","hex-rgb":"HEX 색상 RGB 변환기 | 도구모아24","rgb-hex":"RGB 색상 HEX 변환기 | 도구모아24","url-slug":"페이지 주소 슬러그 생성 | 도구모아24","chapter-time":"영상 챕터 타임코드 정리 | 도구모아24","markdown-table":"Markdown 표 생성기 | 도구모아24","title-case":"영문 제목 첫 글자 변환 | 도구모아24","uuid-list":"UUID v4 목록 생성 | 도구모아24","word-frequency":"단어 빈도 분석기 | 도구모아24","base64-codec":"텍스트 Base64 변환 | 도구모아24","css-gradient":"CSS 선형 그라데이션 만들기 | 도구모아24","reverse-lines":"줄 순서 뒤집기 | 도구모아24","number-lines":"목록 줄 번호 붙이기 | 도구모아24","filename-clean":"파일명 금지문자 정리 | 도구모아24","extension-list":"파일 확장자 목록 분류 | 도구모아24","url-codec":"URL 인코딩·디코딩 | 도구모아24","csv-to-json":"CSV를 JSON으로 바꾸기 | 도구모아24","unix-time":"Unix 시간 UTC·한국시간 변환 | 도구모아24","unicode-normalize":"유니코드 정규화 비교 | 도구모아24","line-wrap":"긴 문장 줄 길이 제한 | 도구모아24","markdown-checklist":"Markdown 체크리스트 생성 | 도구모아24","ics-event":"일정 ICS 파일 만들기 | 도구모아24","utf8-hex":"UTF-8 16진수 변환 | 도구모아24","name-convert":"camel·snake·kebab 이름 변환 | 도구모아24","query-parser":"URL 쿼리 파라미터 분석 | 도구모아24","dedup-lines":"중복 줄 제거 | 도구모아24","sort-lines":"가나다·알파벳 줄 정렬 | 도구모아24","extract-number":"문장 속 숫자 추출기 | 도구모아24"}});
