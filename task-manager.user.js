
// ==UserScript==
// @name         GOOGLE SHEETS TASK FORM
// @namespace    sheets-task-form
// @version      5.2.3
// @description  Task popup for Google Sheets

// @match        https://docs.google.com/spreadsheets/*
// @match        https://hanoiwork.hanoi.gov.vn/*
// @match        https://quanlyvanban.hanoi.gov.vn/*

// @downloadURL  https://raw.githubusercontent.com/gnoucwork203-gov/google-sheets-task-manager/main/task-manager.user.js
// @updateURL    https://raw.githubusercontent.com/gnoucwork203-gov/google-sheets-task-manager/main/task-manager.user.js

// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @connect      script.google.com
// @connect      script.googleusercontent.com
// ==/UserScript==

(function () {
    'use strict';

    // CẤU HÌNH KẾT NỐI GOOGLE SHEETS
    const API_URL = 'https://script.google.com/macros/s/AKfycbzFxb7gcXJq0JgCHaYOmYdCoymkBZXfe88izkxkXCF83_ut3UabJVYkQS9RRiYPP88w/exec';

    const TOKEN = 'BanTuDat_MaBiMat_2026_X9p8K2';

    const OLD_ID = 'tm-task-host';

    document.getElementById(OLD_ID)?.remove();

    // 1. Tạo host
    const host = document.createElement('div');
    host.id = OLD_ID;

    Object.assign(host.style, {
        position: 'fixed',
        right: '25px',
        bottom: '25px',
        zIndex: '2147483647'
    });

    document.body.appendChild(host);

    // 2. Tạo Shadow DOM
    const shadow = host.attachShadow({ mode: 'open' });

    // 3. Tạo CSS
    const style = document.createElement('style');

    style.textContent = `
      * {
        box-sizing: border-box;
        font-family: Arial, sans-serif;
      }

      #open {
        background: #16834a;
        color: white;
        border: 0;
        border-radius: 30px;
        padding: 15px 22px;
        font-size: 14px;
        font-weight: bold;
        cursor: pointer;
      }

      #popup {
        display: none;
        position: absolute;
        right: 0;
        bottom: 65px;
        width: 340px;
        padding: 20px;
        background: white;
        color: #222;
        border-radius: 12px;
        box-shadow: 0 5px 25px #0004;
      }

      label {
        display: block;
        margin: 10px 0 5px;
        font-weight: bold;
        font-size: 13px;
      }

      input, select, textarea {
        display: block;
        width: 100%;
        padding: 10px;
        border: 1px solid #ccc;
        border-radius: 6px;
        background: white;
        color: #222;
      }

      textarea {
        height: 75px;
      }

      button {
        cursor: pointer;
      }

      #send {
        width: 100%;
        margin-top: 15px;
        padding: 12px;
        background: #16834a;
        color: white;
        border: 0;
        border-radius: 6px;
        font-weight: bold;
      }
    `;

    shadow.appendChild(style);

    // Hàm tạo phần tử
    function create(tag, attrs = {}, parent = shadow) {
        const el = document.createElement(tag);

        for (const [key, value] of Object.entries(attrs)) {
            if (key === 'text') {
                el.textContent = value;
            } else if (key === 'className') {
                el.className = value;
            } else {
                el.setAttribute(key, value);
            }
        }

        parent.appendChild(el);
        return el;
    }

    // 4. Tạo nút mở
    const open = create('button', {
        id: 'open',
        type: 'button',
        text: 'Thêm công việc'
    });

    // 5. Tạo popup
    const popup = create('div', { id: 'popup' });

    const title = create('h3', {
        text: 'THÊM CÔNG VIỆC'
    }, popup);

    const close = create('button', {
        type: 'button',
        text: 'Đóng'
    }, popup);

    close.style.marginBottom = '10px';

    // 6. Tạo form
    const form = create('form', {}, popup);

    // Ngăn Google Sheets xử lý sự kiện paste từ form
    form.addEventListener('paste', event => {
        event.stopPropagation();
    }, true);

    // Ngăn Google Sheets bắt các phím tắt khi đang nhập form
    form.addEventListener('keydown', event => {
        if (
            (event.ctrlKey || event.metaKey) &&
            ['v', 'c', 'x', 'a'].includes(event.key.toLowerCase())
        ) {
            event.stopPropagation();
        }
    }, true);

    // Ngăn sự kiện bàn phím lan ra Google Sheets
    form.addEventListener('keyup', event => {
        event.stopPropagation();
    }, true);

    function addField(labelText, name, type = 'text', options = []) {
    create('label', { text: labelText }, form);

    let input;

    if (type === 'select') {
        input = create('select', {
            name,
            required: ''
        }, form);

        create('option', {
            value: '',
            text: '-- Vui lòng chọn --'
        }, input);

        options.forEach(value => {
            create('option', {
                value,
                text: value
            }, input);
        });

        } else {
            input = create(
                type === 'textarea' ? 'textarea' : 'input',
                {
                    name,
                    required: '',
                    ...(type === 'textarea' ? {} : { type })
                },
                form
            );
        }
    
        return input;
    }

    // Các trường thông tin
    addField('Họ tên', 'name');
    
    addField('Tổ', 'team', 'select', [
        'Đầu tư',
        'Tài chính',
        'CĐS và Công thương'
    ]);
    
    addField('Độ khẩn', 'urgency', 'select', [
        'Thường',
        'Hỏa tốc'
    ]);
    
    addField('Thời hạn', 'deadline', 'date');
    
    addField('Nhiệm vụ', 'task', 'textarea');
    
        create('button', {
            id: 'send',
            type: 'submit',
            text: 'KIỂM TRA DỮ LIỆU'
        }, form);
    
        const status = create('p', {
            id: 'status',
            text: 'Sẵn sàng nhập dữ liệu.'
        }, popup);
    
        // 7. Sự kiện
        open.addEventListener('click', () => {
            popup.style.display = 'block';
            console.log('[TASK 4.0] OPEN SUCCESS');
        });
    
        close.addEventListener('click', () => {
            popup.style.display = 'none';
        });


form.addEventListener('submit', event => {
    event.preventDefault();

    const data = Object.fromEntries(
        new FormData(form).entries()
    );

    const sendButton = shadow.querySelector('#send');

    sendButton.disabled = true;
    sendButton.textContent = 'ĐANG GỬI...';

    status.textContent = 'Đang kết nối Google Sheets...';
    status.style.color = '#555';

    const params = new URLSearchParams();

    params.set('token', TOKEN);
    params.set('name', data.name);
    params.set('team', data.team);
    params.set('urgency', data.urgency);
    params.set('deadline', data.deadline);
    params.set('task', data.task);

    GM_xmlhttpRequest({
        method: 'POST',
        url: API_URL,

        headers: {
            'Content-Type':
                'application/x-www-form-urlencoded;charset=UTF-8'
        },

        data: params.toString(),
        timeout: 30000,

        onload: function(response) {
            try {
                const result = JSON.parse(response.responseText);

                if (!result.success) {
                    throw new Error(result.message);
                }

                status.textContent = '✓ ' + result.message;
                status.style.color = 'green';

                // Xóa form sau khi gửi thành công
                form.reset();

                console.log('[TM] Gửi thành công:', data);

            } catch (error) {
                status.textContent = 'Lỗi: ' + error.message;
                status.style.color = 'red';

                console.error('[TM] Response:', response.responseText);
            }

            sendButton.disabled = false;
            sendButton.textContent = 'GỬI CÔNG VIỆC';
        },

        onerror: function(error) {
            status.textContent = 'Không thể kết nối Apps Script.';
            status.style.color = 'red';

            console.error('[TM] Network error:', error);

            sendButton.disabled = false;
            sendButton.textContent = 'GỬI CÔNG VIỆC';
        },

        ontimeout: function() {
            status.textContent =
                'Hết thời gian chờ. Hãy kiểm tra Sheet trước khi gửi lại.';

            status.style.color = 'red';

            sendButton.disabled = false;
            sendButton.textContent = 'GỬI CÔNG VIỆC';
        }
    });
});


    console.log('[TASK 4.0] SCRIPT LOADED');
    console.log('[TASK 4.0] ELEMENTS:', {
        button: !!shadow.querySelector('#open'),
        popup: !!shadow.querySelector('#popup'),
        form: !!shadow.querySelector('form')
    });

})();

