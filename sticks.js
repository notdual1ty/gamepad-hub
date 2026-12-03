// Схема пружинного узла (вкладка «Стики»): ползунок меняет сжатие пружины и подсказку.
(function () {
  var range = document.getElementById('stk-range');
  var coil = document.getElementById('stk-coil');
  var out = document.getElementById('stk-out');
  var hint = document.getElementById('stk-hint');
  if (!range || !coil || !out || !hint) return;

  function springPath(gf) {
    var t = (gf - 30) / 70;            // 0 = мягко, 1 = туго
    var turns = 7 + Math.round(t * 3); // больше витков при сильном сжатии
    var top = 146, bottom = 196, amp = 16 - t * 6;
    var h = (bottom - top) / (turns * 2), d = 'M150 ' + top, y = top, i;
    for (i = 0; i < turns * 2; i++) {
      y += h;
      d += ' L' + (150 + (i % 2 === 0 ? amp : -amp)) + ' ' + y.toFixed(1);
    }
    return d + ' L150 ' + bottom;
  }
  function text(gf) {
    if (gf <= 45) return 'Мягкий ход: проще микроконтроль и плавная доводка прицела в шутерах.';
    if (gf >= 80) return 'Тугой возврат: стабильный центр и точность руления в автосимах.';
    return 'Среднее натяжение: баланс между мягким ходом и уверенным возвратом.';
  }
  function update() {
    var gf = parseInt(range.value, 10) || 60;
    coil.setAttribute('d', springPath(gf));
    out.textContent = gf + ' gf';
    hint.textContent = text(gf);
  }
  range.addEventListener('input', update);
  update();
})();