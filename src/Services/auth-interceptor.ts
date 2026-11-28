export const authInterceptor = () => {

    const token = localStorage.getItem('accessToken');
    if(!token) throw new Error("Token was not found");

    try {
        
    } catch (error) {
        
    }
}