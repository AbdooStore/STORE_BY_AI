# في ملف config/views.py (الكود النهائي والمصحح)

# 🚨 استيراد المكتبات الأساسية والـ Decorators
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt 
from django.contrib.auth.decorators import login_required 
import json

# 🔑 استيراد النماذج (باستخدام النقطة '.' لحل مشكلة UserProfile)
from .models import UserProfile 
from allauth.socialaccount.models import SocialAccount 


# ----------------------------------------------------
# 1. دالة إضافة النقاط (API: /api/user/add-points/)
# ----------------------------------------------------
@csrf_exempt 
@require_POST
def add_points_view(request):
    """
    نقطة نهاية لمعالجة طلب إضافة النقاط.
    """
    try:
        data = json.loads(request.body)
        user_google_uid = data.get('googleId')
        points_to_add = data.get('points', 0)
        
        if not user_google_uid or points_to_add <= 0:
            return JsonResponse({'success': False, 'message': 'بيانات غير كافية.'}, status=400)

        # البحث عن حساب المستخدم عبر SocialAccount
        try:
            social_account = SocialAccount.objects.get(uid=user_google_uid, provider='google')
            user = social_account.user 
        except SocialAccount.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'حساب جوجل غير موجود.'}, status=404)

        # الحصول على ملف الـ Profile (النقاط)
        try:
            profile = user.userprofile 
        except UserProfile.DoesNotExist:
             return JsonResponse({'success': False, 'message': 'ملف المستخدم (Profile) غير موجود.'}, status=404)

        # زيادة النقاط والحفظ
        profile.points += points_to_add
        profile.save()

        return JsonResponse({
            'success': True,
            'newPoints': profile.points 
        }, status=200)

    except Exception as e:
        print(f"Error adding points: {e}")
        return JsonResponse({'success': False, 'message': 'حدث خطأ داخلي. راجع السيرفر.'}, status=500)

# ----------------------------------------------------
# 2. دالة جلب بيانات المستخدم (API: /api/user/data/)
# ----------------------------------------------------
@login_required 
def get_user_data(request):
    """
    جلب بيانات المستخدم (الاسم والنقاط) للمستخدم الحالي الذي سجل دخوله.
    """
    user = request.user
    
    # 1. الحصول على ملف Profile (باستخدام get_or_create كإجراء احتياطي)
    try:
        profile = user.userprofile
    except UserProfile.DoesNotExist:
        profile, created = UserProfile.objects.get_or_create(user=user)

    # 2. تجهيز البيانات
    user_data = {
        'isAuthenticated': True,
        'id': user.id,
        'name': user.get_full_name() or user.username,
        'points': profile.points,
        'googleId': None, 
    }
    
    # 3. جلب Google ID لاستخدامه لاحقاً في add_points_view
    try:
        social_account = user.socialaccount_set.get(provider='google')
        user_data['googleId'] = social_account.uid
    except:
        pass

    return JsonResponse(user_data)