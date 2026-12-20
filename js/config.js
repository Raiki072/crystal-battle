// 共通設定・定数
const $=id=>document.getElementById(id);
const ROW=['前衛','後衛'];
const alive=f=>f.filter(Boolean);
const frontTarget=f=>f[0]||f[1]||null;
