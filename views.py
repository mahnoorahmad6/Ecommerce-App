from rest_framework import serializers, generics,permissions
from rest_framework.views import APIView
from .models import Product, CartItem
from django.contrib.auth.hashers import make_password
from .serializers import ProductSerializer, UserSerializer, CartItemSerializer
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework import status
import stripe
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework_simplejwt.views import TokenObtainPairView
import json
from .serializers import MyTokenObtainPairSerializer
from django.shortcuts import get_object_or_404

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class ProductListView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes=[JWTAuthentication]
    def get(self, request):
        products = Product.objects.all()
        serializer = ProductSerializer(products, many=True, partial=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RegisterUserView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes=[JWTAuthentication]
    def post(self, request):
        data = request.data
        data['password'] = make_password(data['password'])  # hash the password
        serializer = UserSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'User registered'}, status=201)
        return Response(serializer.errors, status=400)

class ProductDetailView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes=[JWTAuthentication]
    def get_object(self, pk):
        return get_object_or_404(Product, pk=pk)
    def get(self,request,pk):
        try:
           product=Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response("Product doesn't exist")
        serializer=ProductSerializer(product)
        return Response(serializer.data)
    def patch(self, request, pk):
        product = self.get_object(pk)
        if not product:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = ProductSerializer(product, data=request.data,partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        product = self.get_object(pk)
        if not product:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    


@csrf_exempt
def create_checkout_session(request):
    if request.method == "POST":
        data = json.loads(request.body)
        items = data.get("items", [])

        line_items = [
            {
                "price_data": {
                    "currency": "usd",
                    "product_data": {"name": item["name"]},
                    "unit_amount": int(float(item["price"]) * 100),  # cents
                },
                "quantity": item["quantity"],
            }
            for item in items
        ]

        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=line_items,
            mode="payment",
            success_url="http://localhost:3000/success",
            cancel_url="http://localhost:3000/cancel",
        )
        return JsonResponse({"id": session.id})

class CartItemListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes=[JWTAuthentication]
    serializer_class=CartItemSerializer
    def get_queryset(self):
        return CartItem.objects.filter(user_id=self.request.user).select_related('product_id')

class AddToCartView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]  # ✅ Only logged-in users

    def post(self, request):
        product = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))  # ✅ safe default

        if not product:
            return Response({"detail": "Product ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Check if product exists
        try:
            product = Product.objects.get(pk=product)
        except Product.DoesNotExist:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)

        # ✅ Ensure unique (user, product)
        cart_item = CartItem.objects.create(
            quantity= quantity,
            product_id=product,
            user_id=request.user
        )
       
        cart_item.save()

        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class IncreaseCartItemQuantityView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes=[JWTAuthentication]

    def put(self, request, pk):
        try:
            cart_item = CartItem.objects.get(pk=pk, user_id=request.user)
        except CartItem.DoesNotExist:
            return Response({"detail": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

        cart_item.quantity += 1
        cart_item.save()

        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DecreaseCartItemQuantityView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes=[JWTAuthentication]

    def put(self, request, pk):
        try:
            cart_item = CartItem.objects.get(pk=pk, user_id=request.user.id)
        except CartItem.DoesNotExist:
            return Response({"detail": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

        cart_item.quantity -= 1

        # If quantity becomes 0 or less → delete item
        if cart_item.quantity <= 0:
            cart_item.delete()
            return Response({"detail": "Cart item removed."}, status=status.HTTP_204_NO_CONTENT)

        cart_item.save()

        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data, status=status.HTTP_200_OK)



class RemoveCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes=[JWTAuthentication]
    def delete(self, request, pk):
        try:
            cart_item = CartItem.objects.get(pk=pk, user_id=request.user.id)
        except CartItem.DoesNotExist:
            return Response({"detail": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

        cart_item.delete()
        return Response({"detail": "Cart item removed."}, status=status.HTTP_204_NO_CONTENT)
class ClearCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes=[JWTAuthentication]
    def delete(self, request):
        CartItem.objects.filter(user_id=request.user.id).delete()
        return Response({"detail": "Cart cleared."}, status=status.HTTP_204_NO_CONTENT)

    
    
