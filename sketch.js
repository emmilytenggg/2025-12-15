// sketch.js：p5.js 知識樹畫布
// 初始畫一棵沒有葉子的樹；H5P 答對後長出一顆紅蘋果，並顯示作答訊息。

var apples = [];          // 儲存蘋果位置 {x, y}
var treeBaseX, treeBaseY; // 樹幹底部中心點
var branches = [];        // 樹枝末端點，用來掛蘋果

function setup() {
  var canvas = createCanvas(300, 400);
  canvas.parent('p5-area');

  // 監聽 bridge.js 傳來的作答事件（只註冊一次，避免蘋果重複長出）
  window.addEventListener('h5p-answer', function(e) {
    console.log('sketch 收到 h5p-answer：', e.detail);
    if (e.detail.isCorrect) {
      addApple();
    }
    showAnswerInfo(e.detail);
  });

  treeBaseX = width / 2;
  treeBaseY = height - 40;
  generateBranches();
}

function draw() {
  background(240, 248, 255);

  // 畫樹
  drawTree();

  // 畫所有蘋果
  for (var i = 0; i < apples.length; i++) {
    drawApple(apples[i].x, apples[i].y);
  }
}

function generateBranches() {
  branches = [];
  // 樹枝從樹幹頂端往上分叉，產生若干個可掛蘋果的末端點
  var startX = treeBaseX;
  var startY = treeBaseY - 100;
  for (var i = 0; i < 8; i++) {
    var bx = startX + random(-60, 60);
    var by = startY + random(-120, -20);
    branches.push({x: bx, y: by});
  }
}

function drawTree() {
  // 樹幹
  stroke(101, 67, 33);
  strokeWeight(12);
  line(treeBaseX, treeBaseY, treeBaseX, treeBaseY - 100);

  // 主幹分叉
  strokeWeight(6);
  line(treeBaseX, treeBaseY - 100, treeBaseX - 40, treeBaseY - 160);
  line(treeBaseX, treeBaseY - 100, treeBaseX + 40, treeBaseY - 160);
  line(treeBaseX, treeBaseY - 100, treeBaseX - 20, treeBaseY - 220);
  line(treeBaseX, treeBaseY - 100, treeBaseX + 20, treeBaseY - 220);

  // 小樹枝
  strokeWeight(3);
  line(treeBaseX - 40, treeBaseY - 160, treeBaseX - 70, treeBaseY - 180);
  line(treeBaseX - 40, treeBaseY - 160, treeBaseX - 10, treeBaseY - 190);
  line(treeBaseX + 40, treeBaseY - 160, treeBaseX + 70, treeBaseY - 180);
  line(treeBaseX + 40, treeBaseY - 160, treeBaseX + 10, treeBaseY - 190);
  line(treeBaseX - 20, treeBaseY - 220, treeBaseX - 45, treeBaseY - 250);
  line(treeBaseX - 20, treeBaseY - 220, treeBaseX + 5, treeBaseY - 250);
  line(treeBaseX + 20, treeBaseY - 220, treeBaseX + 45, treeBaseY - 250);
  line(treeBaseX + 20, treeBaseY - 220, treeBaseX - 5, treeBaseY - 250);
}

function drawApple(x, y) {
  fill(220, 20, 60); // 紅色
  noStroke();
  ellipse(x, y, 22, 26); // 蘋果圓形
  fill(34, 139, 34);   // 葉梗
  rect(x - 2, y - 14, 4, 8);
}

function addApple() {
  if (branches.length === 0) return;
  // 從可用樹枝末端隨機挑一個位置，避免重疊
  var idx = floor(random(branches.length));
  var b = branches[idx];
  apples.push({x: b.x, y: b.y});
  branches.splice(idx, 1); // 用過的位置不再重複掛蘋果
}

// 將作答訊息寫到 HTML 的 #answer-info
window.showAnswerInfo = function(data) {
  var el = document.getElementById('answer-info');
  if (!el) return;
  var resultText = data.isCorrect ? '✅ 答對' : '❌ 答錯';
  var html = '<strong>第 ' + data.questionNumber + ' 題</strong>：' + resultText + '<br>' +
             '作答時間：' + data.duration + ' 秒<br>' +
             '作答時間點：' + data.timestamp + '<br>' +
             '題目：' + data.questionText;
  el.innerHTML = html;
};
