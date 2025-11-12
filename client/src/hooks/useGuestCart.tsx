import { useEffect, useState } from "react";
import { getDathangMabaogiaCookie } from "@/api/authApi";
import { clearExpiredCookie, CurrentCart, getCurrentCart } from "@/api/contentApi";


export function useGuestCart() {
    const [cart, setCart] = useState<CurrentCart | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Lấy giỏ hàng hiện tại
    const fetchCart = async () => {
        console.log("🔄 [useGuestCart] fetchCart started...");
        setLoading(true);
        setError(null);

        try {
            // Xóa invalid cookies trước khi bắt đầu
            clearExpiredCookie();

            // Kiểm tra và lấy DathangMabaogia nếu chưa có
            const existingDathang = localStorage.getItem('DathangMabaogia');
            if (!existingDathang) {
                console.log('🔥 [useGuestCart] DathangMabaogia not found, fetching from cookie API...');
                await getDathangMabaogiaCookie();
            }

            console.log("🔄 [useGuestCart] About to call getCurrentCart...");
            const cartData = await getCurrentCart();
            console.log("🔄 [useGuestCart] getCurrentCart result:", cartData);
            setCart(cartData);
            console.log("🔄 [useGuestCart] Cart state updated");

            // Lưu ASP Session Cookie vào localStorage để đồng bộ với API xóa
            const cookies = document.cookie.split(';');
            for (const cookie of cookies) {
                const [name, value] = cookie.trim().split('=');
                if (name.startsWith('ASPSESSIONID')) {
                    localStorage.setItem('aspSessionName', name);
                    localStorage.setItem('aspSessionValue', value);
                    console.log('🔥 [useGuestCart] Saved ASP Session to localStorage:', name + "=" + value);
                }
                // Lưu DathangMabaogia nếu có
                if (name === 'DathangMabaogia') {
                    localStorage.setItem('DathangMabaogia', value);
                    console.log('🔥 [useGuestCart] Saved DathangMabaogia to localStorage:', value);
                }
            }

        } catch (err) {
            setError('Không thể tải giỏ hàng');
            console.error('🔥 [useGuestCart] Error fetching cart:', err);
        } finally {
            setLoading(false);
            console.log("🔄 [useGuestCart] fetchCart completed, loading set to false");
        }
    };

    // Refresh giỏ hàng sau khi thêm sản phẩm
    const refreshCart = () => {
        console.log("🔄 [useGuestCart] refreshCart called, calling fetchCart...");
        fetchCart();
    };

    // Lấy tổng số lượng sản phẩm trong giỏ
    const getTotalItems = () => {
        if (!cart?.items) {
            console.log("🔄 [useGuestCart] getTotalItems: cart.items is null/undefined, returning 0");
            return 0;
        }
        const total = cart.items.reduce((total, item) => total + item.quantity, 0);
        console.log("🔄 [useGuestCart] getTotalItems: calculated total =", total);
        return total;
    };

    // Tự động load giỏ hàng khi component mount
    useEffect(() => {
        fetchCart();
    }, []);

    return {
        cart,
        loading,
        error,
        refreshCart,
        getTotalItems,
    };
}