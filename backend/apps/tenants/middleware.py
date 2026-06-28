class TenantMiddleware:
    """
    Middleware that injects the tenant from the authenticated user into the request.
    This ensures all views have access to request.tenant for queryset filtering.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.tenant = None
        if hasattr(request, 'user') and request.user.is_authenticated:
            request.tenant = getattr(request.user, 'tenant', None)
        response = self.get_response(request)
        return response
