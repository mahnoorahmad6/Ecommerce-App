from django.urls import path
from .views import MyTokenObtainPairView,ProductListView, RegisterUserView, ProductDetailView, create_checkout_session, ClearCartView
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
from .views import RegisterUserView,CartItemListView,AddToCartView,RemoveCartItemView, IncreaseCartItemQuantityView, DecreaseCartItemQuantityView
urlpatterns = [
    path('login/user/',MyTokenObtainPairView.as_view()),
    path('login/user/refresh',TokenRefreshView.as_view()),
    path('register/user/',RegisterUserView.as_view()),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('create-checkout-session/', create_checkout_session),
    path('cart/', CartItemListView.as_view(), name='cart-list'),
    path('cart/add/', AddToCartView.as_view(), name='cart-add'),
    path('cart/increase/<int:pk>/', IncreaseCartItemQuantityView.as_view(), name='cart-update'),
    path('cart/decrease/<int:pk>/', DecreaseCartItemQuantityView.as_view(), name='cart-decrease'),
    path('cart/clear/', ClearCartView.as_view(), name='cart-empty'),
    path('cart/remove/<int:pk>/', RemoveCartItemView.as_view(), name='cart-remove'),


]
