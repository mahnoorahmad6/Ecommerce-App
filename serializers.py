from rest_framework import serializers 
from .models import Product,User, CartItem
from django.contrib.auth.hashers import make_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class ProductSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False)
    class Meta:
        fields = '__all__'
        model=Product
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']
        extra_kwargs = {
            'password': {'write_only': True}
        }
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls,user):
        token=super().get_token(user)
        token['role']=user.role
        return token
class CartItemSerializer(serializers.ModelSerializer):
    product=ProductSerializer(source="product_id", read_only=True)#done because we want product's full info like name, description etc
    #not just id
    class Meta:
        model=CartItem
        fields=['id', 'quantity', 'product','user_id']


