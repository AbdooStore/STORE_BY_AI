// في ملف Login.js (الكود الكامل)

// ----------------------------------------------------
// 1. الدوال الأساسية لجلب وتحديث واجهة المستخدم
// ----------------------------------------------------

// دالة تحديث واجهة المستخدم (تظهر/تخفي الأزرار وتحدث النقاط)
function updateUIForUser(user) {
    // جلب العناصر عبر ID
    const loginLink = document.getElementById('loginLink');
    const menuToggle = document.getElementById('menuToggle');
    const pointsDisplayHeader = document.getElementById('pointsDisplayHeader');
    const userNameDisplay = document.getElementById('userNameDisplay'); // في القائمة الجانبية
    const userPointsDisplay = document.getElementById('userPointsDisplay'); // في القائمة الجانبية
    const headerPointsValue = document.getElementById('headerPointsValue'); // في الهيدر

    if (user && user.isAuthenticated) {
        // حالة تسجيل الدخول الناجح
        if (loginLink) loginLink.style.display = 'none';
        if (menuToggle) menuToggle.style.display = 'block';
        if (pointsDisplayHeader) pointsDisplayHeader.style.display = 'block';

        // تحديث بيانات المستخدم
        if (userNameDisplay) userNameDisplay.textContent = user.name;
        if (userPointsDisplay) userPointsDisplay.textContent = user.points;
        if (headerPointsValue) headerPointsValue.textContent = user.points;
        
        // حفظ بيانات المستخدم لاستخدامها في عمليات الدفع
        localStorage.setItem('currentUser', JSON.stringify(user));

    } else {
        // حالة عدم تسجيل الدخول
        if (loginLink) loginLink.style.display = 'block';
        if (menuToggle) menuToggle.style.display = 'none';
        if (pointsDisplayHeader) pointsDisplayHeader.style.display = 'none';
        
        // تنظيف البيانات المخزنة
        localStorage.removeItem('currentUser');
    }
}

// دالة جلب المستخدم من التخزين المحلي
function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// دالة جلب بيانات المستخدم من الخادم بعد إعادة التوجيه
async function fetchUserDataAndInitialize() {
    try {
        // 🚨 هذا الطلب يكتشف الكوكيز ويجلب البيانات
        const response = await fetch('/api/user/data/'); 
        
        if (response.ok) {
            const userData = await response.json();
            // تحديث الواجهة وحفظ البيانات
            updateUIForUser(userData);
            return userData;
        }
        
    } catch (error) {
        console.error('فشل جلب بيانات المستخدم:', error);
    }
    
    // في حال فشل الطلب أو عدم المصادقة
    updateUIForUser(null);
    return null;
}

// ----------------------------------------------------
// 2. دالة إضافة النقاط (للاختبار)
// ----------------------------------------------------

async function processPayment() {
    const user = getCurrentUser();
    
    if (!user) {
        showToast('يرجى تسجيل الدخول أولاً لإجراء عملية شراء.', 'error');
        return;
    }
    
    // البيانات التي سنرسلها إلى Django
    const data = {
        googleId: user.googleId, 
        points: 1 // إضافة نقطة واحدة
    };

    try {
        const response = await fetch('/api/user/add-points/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                // تحديث النقاط محلياً
                user.points = result.newPoints;
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                // تحديث الواجهة
                updateUIForUser(user);
                
                showToast(`تمت إضافة نقطة بنجاح! رصيدك الجديد: ${result.newPoints}`, 'success');
                return true;
            } else {
                showToast(`فشل إضافة النقطة: ${result.message}`, 'error');
                return false;
            }
        } else {
            showToast('فشل الاتصال بالخادم لإضافة النقطة.', 'error');
            return false;
        }
    } catch (error) {
        console.error('خطأ أثناء إضافة النقطة:', error);
        showToast('حدث خطأ غير متوقع أثناء معالجة الدفع.', 'error');
        return false;
    }
}

// ----------------------------------------------------
// 3. التهيئة (Initialization)
// ----------------------------------------------------

// 🚨 تشغيل الدالة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // هذه الدالة هي التي تكتشف تسجيل الدخول وتحدث الواجهة
    fetchUserDataAndInitialize(); 
});