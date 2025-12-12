from django.contrib.auth.models import User
from rest_framework import serializers

from products.models import Product
from .models import Review


class UserShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']


class ReviewSerializer(serializers.ModelSerializer):
    author = UserShortSerializer(read_only=True)

    product_id = serializers.PrimaryKeyRelatedField(
        source='product',
        queryset=Product.objects.all(),
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'product_id',
            'author',
            'text',
            'rating',
            'created_at',
        ]
        read_only_fields = ['created_at']
        extra_kwargs = {
            'product_id': {'write_only': True},
        }
