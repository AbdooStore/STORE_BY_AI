# في ملف mygame_shop/urls.py

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    # 🔑 1. مسار الإدارة: يجب أن يكون هذا السطر موجوداً
    path('admin/', admin.site.urls), 
    
    # 2. مسار المصادقة (لـ allauth)
    path('accounts/', include('allauth.urls')), 
    
    # 3. مسار تطبيقك (الصفحة الرئيسية)
    path('', include('config.urls')), 
]