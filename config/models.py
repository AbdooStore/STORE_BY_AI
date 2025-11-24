# في ملف config/models.py (الكود المصحح)

from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

# 🚨 نموذج UserProfile (لا تغيير هنا)
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    points = models.IntegerField(default=0)
    google_id = models.CharField(max_length=255, blank=True, null=True, unique=True)

    def __str__(self):
        return self.user.username
    
# 🔑 دالة Signal: تم تبسيطها والاعتماد على created=True فقط
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    # نستخدم created=True لنتأكد أنه يتم تشغيلها عند الإنشاء فقط
    if created:
        UserProfile.objects.create(user=instance)