// bridge.js：H5P 與 p5.js 之間的橋
// 監聽 iframe 裡 H5P.externalDispatcher 的 xAPI 事件，
// 解析答對/答錯與作答時間，再透過 window 事件傳給 sketch.js。

(function() {
  var iframe = null;
  var questionIndex = 0;
  var dispatcherBound = false;

  function onH5PEvent(event) {
    var stmt = event.data && event.data.statement;
    if (!stmt) return;

    var verbId = stmt.verb && stmt.verb.id;
    var result = stmt.result;
    if (!result) return;

    // H5P 可能發 answered 或 interacted，兩者都接受
    if (verbId !== 'http://adlnet.gov/expapi/verbs/answered'
        && verbId !== 'http://adlnet.gov/expapi/verbs/interacted') {
      return;
    }

    questionIndex++;

    var isCorrect = !!result.success;          // true/false
    var duration = result.duration || 0;       // 作答秒數
    var response = result.response || '';      // 學生選的答案
    var questionText = (stmt.object && stmt.object.definition && stmt.object.definition.name)
                      || '第 ' + questionIndex + ' 題';

    // 組裝資料傳給 sketch.js
    var answerData = {
      questionNumber: questionIndex,
      questionText: questionText,
      isCorrect: isCorrect,
      duration: duration,
      response: response,
      timestamp: new Date().toLocaleString()
    };

    console.log('bridge 收到作答：', answerData);
    window.dispatchEvent(new CustomEvent('h5p-answer', { detail: answerData }));
  }

  function bindDispatcher() {
    if (dispatcherBound) return;
    if (!iframe) return;

    try {
      var dispatcher = iframe.contentWindow.H5P.externalDispatcher;
      if (dispatcher && dispatcher.on) {
        dispatcher.on('xAPI', onH5PEvent);
        dispatcherBound = true;
        console.log('bridge 已綁定 H5P.externalDispatcher');
      } else {
        console.warn('bridge: externalDispatcher 尚未就緒，稍後重試');
        setTimeout(bindDispatcher, 500);
      }
    } catch (e) {
      console.warn('bridge: 無法存取 iframe 內容，稍後重試', e.message);
      setTimeout(bindDispatcher, 800);
    }
  }

  // 等待 h5pReady 取得 iframe
  window.h5pReady.then(function(iframeEl) {
    if (!iframeEl) return;
    iframe = iframeEl;

    // iframe 內容載入完成後再去抓 dispatcher
    iframe.addEventListener('load', function() {
      console.log('bridge: iframe 載入完成');
      bindDispatcher();
    });

    // 即使沒有 load 事件，也先嘗試綁定一次
    bindDispatcher();
  });
})();
