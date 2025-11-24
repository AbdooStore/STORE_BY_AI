// tracking.js - الكود النهائي بالكامل مع التحديث التلقائي وإيقاف المؤقت

// 1. تعريف العملة الافتراضية
const DEFAULT_CURRENCY = "SAR"; 

// متغير عالمي لتخزين ID المؤقت للتحكم في الإيقاف
let globalIntervalId = null;

// تأكد من أن هذه البيانات موجودة ومحدثة من localStorage
let orderHistory = JSON.parse(localStorage.getItem('abdoostoreOrders') || '[]');

/**
 * الدالة الرئيسية لتتبع الطلب وعرض حالته.
 * يتم تشغيلها عند ضغط زر التتبع، وتتكرر تلقائياً بعدها.
 */
function trackOrder(event) {
    // نستخدم event.target للحصول على الفورم سواء من حدث submit أو من setInterval
    const form = event.target; 
    
    // منع إعادة تحميل الصفحة عند الإرسال (ضروري فقط لحدث submit)
    if (event.type === 'submit') {
        event.preventDefault(); 
    }
    
    const orderIdInput = document.getElementById('order-id');
    const trackingResultDiv = document.getElementById('trackingResult');
    
    // التحقق من وجود حقل الإدخال
    if (!orderIdInput || !trackingResultDiv) {
        console.error("عناصر HTML غير موجودة (order-id أو trackingResult).");
        return; 
    }

    const orderId = orderIdInput.value.trim().toUpperCase().replace('#', ''); 

    trackingResultDiv.style.display = 'block';
    
    // البحث عن الطلب
    let foundOrder = orderHistory.find(order => order.id === orderId); 

    if (foundOrder) {
        
        const currentTime = new Date().getTime();
        let orderCreationTime = foundOrder.creationTimeMs; 
        
        // 🚨 التصحيح الأساسي: إذا لم يكن هناك وقت إنشاء، نفترض أنه تم إنشاؤه الآن
        if (!orderCreationTime || orderCreationTime === 0) {
            orderCreationTime = currentTime;
            
            // تحديث الطلب في التخزين المحلي لوضع وقت بدء صحيح له
            foundOrder.creationTimeMs = orderCreationTime;
            let ordersList = JSON.parse(localStorage.getItem('abdoostoreOrders') || '[]');
            const index = ordersList.findIndex(order => order.id === orderId);
            if (index !== -1) {
                ordersList[index].creationTimeMs = orderCreationTime;
                localStorage.setItem('abdoostoreOrders', JSON.stringify(ordersList));
            }
        }
        
        const timeDifferenceMs = currentTime - orderCreationTime;
        const elapsedTimeSeconds = timeDifferenceMs / 1000;
        
        let currentSimulatedStatus;
        let statusClass;

        // 2. منطق المحاكاة الزمنية (المراحل الجديدة: تم تأخير الخطأ إلى ما بعد دقيقتين)
        if (elapsedTimeSeconds < 5) { 
            currentSimulatedStatus = "تم استلام الطلب"; 
            statusClass = "status-pending"; 
        } else if (elapsedTimeSeconds >= 5 && elapsedTimeSeconds < 10) { 
            currentSimulatedStatus = "قيد المراجعة";
            statusClass = "status-processing"; 
        } else if (elapsedTimeSeconds >= 10 && elapsedTimeSeconds < 120) { // حتى دقيقتين (120 ثانية)
            currentSimulatedStatus = "جاري تجهيز الطلب"; 
            statusClass = "status-processing"; 
        } else if (elapsedTimeSeconds >= 120 && elapsedTimeSeconds < 130) { // 2:00 إلى 2:10 دقيقة
            currentSimulatedStatus = "تم تجهيز الطلب"; 
            statusClass = "status-ready";
        } else if (elapsedTimeSeconds >= 130 && elapsedTimeSeconds < 180) { // 2:10 إلى 3 دقائق (مرحلة الخطأ)
            currentSimulatedStatus = "❗️ حدث خطأ ما (يرجى التواصل معنا فورا)";
            statusClass = "status-error";
        } else { // بعد 3 دقائق
            currentSimulatedStatus = "تم تنفيذ الطلب (تم شحنه/وصل بنجاح)"; 
            statusClass = "status-completed"; 
        }

        // 3. حساب إجمالي الطلب (تم تعديله لتجنب خطأ NaN)
        const orderTotal = foundOrder.items.reduce((sum, item) => {
            // نضمن أن price و amount هي أرقام، أو نستخدم 0 إذا كانت غير معرفة أو ليست رقماً
            const price = parseFloat(item.price) || 0;
            const amount = parseInt(item.amount) || 0;
            return sum + (price * amount);
        }, 0);
        
        // 4. تحديد الألوان
        let bgColor, borderColor, textColor = '#333'; 
        let isCompleteOrError = false; // لمؤشر الإيقاف التلقائي
        
        if (statusClass === 'status-completed') {
            bgColor = '#e6f7eb';
            borderColor = '#28a745'; 
            textColor = '#28a745';
            isCompleteOrError = true;
        } else if (statusClass === 'status-error') {
            bgColor = '#f8d7da'; 
            borderColor = '#dc3545';
            textColor = '#dc3545'; 
            isCompleteOrError = true;
        } else if (statusClass === 'status-ready' || statusClass === 'status-processing') {
            bgColor = '#fff3cd'; 
            borderColor = '#ffc107';
        } else { // status-pending
            bgColor = '#f0f8ff'; 
            borderColor = '#007bff';
        }
        
        trackingResultDiv.style.backgroundColor = bgColor;
        trackingResultDiv.style.borderColor = borderColor;
        
        trackingResultDiv.innerHTML = `
            <h3 style="color: ${textColor};">✅ تم العثور على الطلب رقم #${foundOrder.id}</h3>
            <p><strong>التاريخ:</strong> ${foundOrder.date}</p>
            <p><strong>الإجمالي:</strong> ${orderTotal.toFixed(2)} ${DEFAULT_CURRENCY}</p>
            <p><strong>الحالة الحالية:</strong> <span class="order-status ${statusClass}" style="font-size: 1.1em; font-weight: bold; color: ${textColor};">${currentSimulatedStatus}</span></p>
            
            ${statusClass === 'status-error' ? 
                `<p style="color: #dc3545; font-weight: bold; margin-top: 15px;">
                    يرجى التوجه إلى صفحة <a href="#contact" style="color: #dc3545; text-decoration: underline;">الدعم والمساعدة</a> وتزويدنا برقم الطلب لتصحيح الخطأ فوراً.
                </p>` : ''}
            
            <p style="font-size: 0.9em; margin-top: 15px;">
                تفاصيل: ${foundOrder.items.map(item => `${item.gameName} (${item.amount})`).join(', ')}
            </p>
        `;
        
        // 5. منطق إيقاف التحديث التلقائي
        if (isCompleteOrError && globalIntervalId) {
            clearInterval(globalIntervalId);
            trackingResultDiv.innerHTML += '<p style="font-size: 0.9em; margin-top: 10px; color: #dc3545; font-weight: bold;">* تم إيقاف التحديث التلقائي. وصلت حالة الطلب إلى النهاية.</p>';
            globalIntervalId = null; // إعادة التعيين
        }


    } else {
        // حالة عدم العثور على الطلب
        // نوقف التحديث التلقائي في حالة البحث عن طلب غير موجود
        if (globalIntervalId) {
            clearInterval(globalIntervalId);
            globalIntervalId = null; 
        }

        trackingResultDiv.style.backgroundColor = '#f8d7da'; 
        trackingResultDiv.style.borderColor = '#dc3545';
        trackingResultDiv.innerHTML = `
            <h3>❌ لم يتم العثور على الطلب</h3>
            <p>الرجاء التأكد من إدخال رقم الطلب بشكل صحيح. إذا استمرت المشكلة، يرجى <a href="[رابط_صفحة_الدعم_الخاصة_بك]" style="color: #dc3545; font-weight: bold;">التواصل مع الدعم الفني</a>.</p>
        `;
    }
}

// 6. الربط وتفعيل التحديث التلقائي عند الضغط الأول
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('tracking-form'); 
    const trackingResultDiv = document.getElementById('trackingResult');

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault(); 

            // مسح أي مؤقت سابق قبل البدء بآخر جديد
            if (globalIntervalId) {
                clearInterval(globalIntervalId);
            }

            // تشغيل التتبع لأول مرة فوراً
            trackOrder(event);
            
            // تفعيل التحديث التلقائي كل 3 ثواني
            globalIntervalId = setInterval(() => {
                // ننشئ حدث وهمي ليتم تمريره إلى trackOrder
                trackOrder(event); 
            }, 3000); 

            // عرض رسالة للمستخدم (ستظهر فقط إذا لم يتوقف التحديث فوراً)
            if (globalIntervalId !== null) {
                 trackingResultDiv.innerHTML += '<p style="font-size: 0.9em; margin-top: 10px; color: #1a5a8a;">* يتم تحديث حالة الطلب تلقائياً كل 3 ثوانٍ.</p>';
            }
        });
    }
});