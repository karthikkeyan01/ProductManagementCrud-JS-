const url = "https://6a322ccb7bc5e1c61266a35f.mockapi.io/api/v1/products";

const addBtn = document.getElementById("addBtn");

const productForm = document.getElementById("productForm");

const formContainer = document.getElementById("formContainer");

const formTitle = document.getElementById("formTitle");

const tableBody = document.getElementById("tableBody");

const submitBtn = document.getElementById("submitBtn");

const cancelBtn = document.getElementById("cancelBtn");

const topBtn = document.getElementById("topBtn");

const loading = document.getElementById("loading");

const message = document.getElementById("message");

const modal = document.getElementById("modal");

const productDetails = document.getElementById("productDetails");

const closeModal = document.getElementById("closeModal");

const productName =document.getElementById("productName");

const productPrice =document.getElementById("productPrice");

const imageUrl =document.getElementById("imageUrl");

let currentProductId = null;

let products = [];

window.onload = loadProducts;

window.addEventListener("scroll", () => {

    if(window.scrollY > 300){

        topBtn.classList.remove("hidden");
    } 
    else {

        topBtn.classList.add("hidden");
    }
});

topBtn.addEventListener("click", () => {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

addBtn.addEventListener("click",() => {

    currentProductId = null;

    productForm.reset();

    formTitle.textContent = "Add Product Form";

    submitBtn.textContent = "Add Product";

    formContainer.classList.remove("hidden");

    addBtn.classList.add("hidden");

});

cancelBtn.addEventListener("click", () => {

    currentProductId = null;

    formContainer.classList.add("hidden");

    addBtn.classList.remove("hidden");

    productForm.reset();

    formTitle.textContent = "Add Product Form";

    submitBtn.textContent = "Add Product";
});

productForm.addEventListener("submit", async (event) =>{

    event.preventDefault();

    const productData = {
        name: productName.value,
        price: productPrice.value,
        avatar: imageUrl.value
    };
    
    if(productData.name.trim() === ""){

        showMessage("Product name cannot be null", "error");

        return;
    }
    if(productData.price.trim() === "" || Number(productData.price) <=0){

        showMessage("product must be greater than 0", "error");

        return;
    }
    if(productData.avatar.trim() === ""){

        showMessage("imageUrl cannot be null", "error");

        return;
    }

    try{

        submitBtn.classList.add("loading");

        submitBtn.disabled = true;

        submitBtn.textContent = "Saving...";

        if(currentProductId !== null){

            await updateProduct(productData);

            showMessage("Product Details updated!", "success");

        }
        else{

            await addProduct(productData);

            showMessage("Product Added Successfully!", "success");
        }

        formContainer.classList.add("hidden");

        addBtn.classList.remove("hidden");

        productForm.reset();

        currentProductId = null;

        await loadProducts();
    }
    catch(error){

        showMessage(error.message, "error");
    }
    finally {

        submitBtn.classList.remove("loading");

        submitBtn.disabled = false;

        submitBtn.textContent = "Add Product";
    }
});

closeModal.addEventListener("click", () => {

    modal.style.display = "none";

});

window.addEventListener("click", (event) => {

    if(event.target === modal){

        modal.style.display = "none";
    }
});

function showLoading(){

    loading.classList.remove("hidden");
}

function hideLoading(){

    loading.classList.add("hidden");
}

function showMessage(text, type){

    message.textContent = text;

    if(type === "success"){

        message.style.color = "green";
    }
    else{
        message.style.color = "red";
    }

    setTimeout(() =>{message.textContent = ""; 
        message.style.color = "";}, 3000);
}

async function loadProducts(){

    try{

        showLoading();

        const response = await fetch(url);

        if(!response.ok){

            throw new Error("Failed to fetch products");
        }

        products = await response.json();
        
        displayProducts();
    }
    catch(error){

        console.error(error.message);
        
        showMessage(
            "Failed to load products", "error");
    }
    finally{

        hideLoading();
    }
}

function displayProducts(){
    
    tableBody.innerHTML = "";

    products.forEach(product =>{
        
        const row = document.createElement("tr");
        
        row.innerHTML = `
        <td>
        <a href="#" onclick="showProductDetails('${product.id}')">${product.name}</a>
        </td>

        <td>${product.price}</td>

        <td>
        <img src="${product.avatar}" alt="${product.name}" width="70" height="70">
        </td>

        <td>
        <button onclick="editProduct('${product.id}')"> Edit </button>
        
        <button onclick="deleteProduct('${product.id}')"> Delete </button>
        </td>`;

        tableBody.appendChild(row);
    });
}

async function addProduct(productData){

    try{
        const response = await fetch(url,{
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(productData)
        });

        if(!response.ok){

            throw new Error("Failed to add product");
        }

        return await response.json();
    }
    catch(error){

        console.error(error.message);

        throw error;
    }
}

async function updateProduct(productData){

    try{

        const response = await fetch(`${url}/${currentProductId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(productData)
            });
            
            if(!response.ok){

                throw new Error("Failed to update product");
            }

            return await response.json();
        }
        catch(error){

            console.error(error.message);

            throw error;
        }
}

function editProduct(id){

    const product = products.find(product => product.id === id);

    if(!product){

        showMessage(`product with id: ${id} not found`, "error");

        return;
    }

    currentProductId = id;

    productName.value = product.name;

    productPrice.value = product.price;

    imageUrl.value = product.avatar;

    formTitle.textContent = "Update Product Form";

    submitBtn.textContent = "Update Product";

    formContainer.classList.remove("hidden");

    addBtn.classList.add("hidden");

    window.scrollTo({
        top: 0,
        behaviour: "smooth"});
}

async function deleteProduct(id){

    const confirmed = confirm("Are you sure you want to delete this product");

    if(!confirmed){

        return;
    }

    try{

        const response = await fetch(`${url}/${id}`,
            {
                method: "DELETE"
            }
        );

        if(!response.ok){

            throw new Error("Failed to delete product");
        }

        showMessage("Product deleted successfully", "success");

        await loadProducts();
    }
    catch(error){

        console.error(error.message);

        showMessage(error.message, "error");
    }
}

async function showProductDetails(id){

    try{

        showLoading();

        const response = await fetch(`${url}/${id}`);

        if(!response.ok){

            throw new Error("Failed to load product details");
        }

        const product = await response.json();

        const createdDate = new Date(product.createdAt).toLocaleString();

        productDetails.innerHTML = 
        `<h2>${product.name}</h2>

        <p><strong>ID: </strong>${product.id}</p>

        <p><strong>Price: </strong>${product.price}</p>

        <img src="${product.avatar}" alt="${product.name} width="200">

        <p><strong>Created: </strong>${createdDate}</p>`;

        modal.style.display = "flex";
    }
    catch(error){

        console.error(error.message);

        showMessage(error.message, "error");
    }
    finally{

        hideLoading();
    }
}
