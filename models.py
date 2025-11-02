from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

class Product(models.Model):
    productID = models.AutoField(primary_key=True)
    title = models.CharField(max_length=255)
    description = models.TextField()
    image = models.ImageField(upload_to="products/")
    is_quotable = models.BooleanField(default=False)  
    price=models.IntegerField(null=True)
    class Meta:
        db_table = "Product"


class User(AbstractUser):
    Roles = (
        ('admin', 'Admin'),
        ('customer', 'Customer'),
    )
    role = models.CharField(max_length=10, choices=Roles, 
                            default='customer')
    class Meta:
        db_table="User"

class CartItem(models.Model):
    user_id=models.ForeignKey(settings.AUTH_USER_MODEL, 
                            
                           on_delete=models.CASCADE,
                           )
    product_id=models.ForeignKey('Product',on_delete=models.CASCADE)
    quantity=models.PositiveIntegerField(default=1)
    class Meta:
     unique_together = ('user_id', 'product_id')
