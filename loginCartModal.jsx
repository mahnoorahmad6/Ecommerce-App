import Modal from "react-modal"
import "../styles/loginCartModel.css"
import { useNavigate } from "react-router-dom"
Modal.setAppElement('#root')
 const LoginCartModal=({isOpen,onLogin})=>
{
    const navigate=useNavigate()
    return(
    <Modal
    isOpen={isOpen}
    shouldCloseOnOverlayClick={false}
    shouldCloseOnEsc={false}
    contentLabel="Login required"
    className="modal-container"
    overlayClassName="modal-overlay">
    <h2 className="modal-content">Login Required</h2>
    <p className="modal-content">
        You must sign in to access your cart.
    </p>

    <div className="modal-button">
        <button onClick={()=>onLogin()} className="cart-btn-login">
          Sign In
        </button>
    </div>
    </Modal>
    )
}
export default LoginCartModal