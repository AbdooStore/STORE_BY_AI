# في ملف config/apps.py (الكود المصحح)

from django.apps import AppConfig

class ConfigConfig(AppConfig):
    name = 'config'
    default_auto_field = 'django.db.models.BigAutoField'

    # 🔑 دالة ready() التي تضمن تحميل الـ Signals بشكل صريح
    def ready(self):
        # 🚨 استدعاء ملف models.py للتأكد من تسجيل الـ Signals
        import config.models  # لا يتم استخدامه مباشرة، لكنه يضمن تفعيل الـ decorators