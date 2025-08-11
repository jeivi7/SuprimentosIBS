import React, { useState } from "react";

export default function App() {
    const [fornecedoresOpen, setFornecedoresOpen] = useState(false);
    const [fornecedores, setFornecedores] = useState([]); // array de objetos fornecedor
    const [pagina, setPagina] = useState(0);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [selectedState, setSelectedState] = useState("");
    const [selectedFamily, setSelectedFamily] = useState("");
    const [showCadastroModal, setShowCadastroModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [updateCNPJ, setUpdateCNPJ] = useState("");
    const [availableCNPJs, setAvailableCNPJs] = useState([]);
    const [selectedCNPJForUpdate, setSelectedCNPJForUpdate] = useState("");
    const [fornecedorForm, setFornecedorForm] = useState({
        nameFornecedor: "",
        cnpj: "",
        telefone: "",
        estado: "",
        cidade: "",
        family: "",
        comment: ""
    });
    const [updateForm, setUpdateForm] = useState({
        nameFornecedor: "",
        telefone: "",
        estado: "",
        cidade: "",
        family: "",
        comment: "",
        star: ""
    });

    const fornecedoresPorPagina = 4;

    const brazilStates = [
        "Acre", "Alagoas", "Amapá", "Amazonas", "Bahia", "Ceará", "Distrito Federal",
        "Espírito Santo", "Goiás", "Maranhão", "Mato Grosso", "Mato Grosso do Sul",
        "Minas Gerais", "Pará", "Paraíba", "Paraná", "Pernambuco", "Piauí",
        "Rio de Janeiro", "Rio Grande do Norte", "Rio Grande do Sul", "Rondônia",
        "Roraima", "Santa Catarina", "São Paulo", "Sergipe", "Tocantins"
    ];

    const familyOptions = [
        "Gráfica", "Fotógrafo", "Edição de Vídeo", "Brindes Personalizados",
        "Comunicação Visual", "Papelaria", "Marcenaria", "Materiais de Construção",
        "Jardinagem", "Restaurante", "Transporte de Cargas", "Motoboy", "Uniformes",
        "Loja de Computadores", "Acessibilidade", "Eletrodomesticos", "Hospedagem",
        "Ong", "Diversos"
    ];

    const menuOptions = [
        { id: "buscar", label: "Buscar todos os fornecedores" },
        { id: "filtrar", label: "Filtrar fornecedores" },
        { id: "cadastrar", label: "Cadastrar fornecedor" },
        { id: "atualizar", label: "Atualizar fornecedores" },
        { id: "exportar", label: "Exportar fornecedores" },
    ];

    async function fetchFornecedores() {
        try {
            const res = await fetch("https://localhost:7149/api/Fornecedor/get-fornecedores");
            const data = await res.json();

            if (!data.status) {
                alert(data.message || "Erro ao buscar fornecedores");
                return;
            }

            // FIXED: Changed data.Date to data.date (lowercase)
            // data.date é a string concatenada
            // Vamos parsear em blocos por fornecedor (cada um começa com "🏢 *Fornecedor X*")

            const blocos = data.date.split("🏢 *Fornecedor").slice(1); // remove primeira parte vazia

            const parsed = blocos.map((bloco) => {
                // bloco é tipo: " 1*\r\n*Nome*\r\n📄 CNPJ: ... \r\n..."
                const lines = bloco.trim().split(/\r?\n/).map((l) => l.trim());

                // pegar dados de cada linha pela estrutura conhecida:
                return {
                    numero: lines[0].replace("*", ""), // número do fornecedor
                    nome: lines[1].replace(/\*/g, ""),
                    cnpj: lines.find((l) => l.startsWith("📄 CNPJ:"))?.replace("📄 CNPJ:", "").trim().replace(/`/g, "") || "",
                    telefone: lines.find((l) => l.startsWith("📞 Telefone:"))?.replace("📞 Telefone:", "").trim() || "",
                    localizacao: lines.find((l) => l.startsWith("📍 Localização:"))?.replace("📍 Localização:", "").trim() || "",
                    familia: lines.find((l) => l.startsWith("🏷️ Família:"))?.replace("🏷️ Família:", "").trim() || "",
                    comentario: lines.find((l) => l.startsWith("💬 Comentário:"))?.replace("💬 Comentário:", "").trim() || "",
                    avaliacao: lines.find((l) => l.startsWith("⭐ Avaliação:"))?.replace("⭐ Avaliação:", "").trim() || "",
                };
            });

            setFornecedores(parsed);
            setPagina(0);

            // Show success message in a styled balloon
            showSuccessMessage(data.message);
        } catch (e) {
            alert("Erro ao buscar fornecedores: " + e.message);
        }
    }

    async function fetchAllCNPJs() {
        try {
            const res = await fetch("https://localhost:7149/api/Fornecedor/get-fornecedores");
            const data = await res.json();

            if (!data.status) {
                alert(data.message || "Erro ao buscar CNPJs");
                return;
            }

            // Parse CNPJs from the data.date string
            const blocos = data.date.split("🏢 *Fornecedor").slice(1);
            const cnpjs = blocos.map((bloco) => {
                const lines = bloco.trim().split(/\r?\n/).map((l) => l.trim());
                const cnpjLine = lines.find((l) => l.startsWith("📄 CNPJ:"));
                return cnpjLine?.replace("📄 CNPJ:", "").trim().replace(/`/g, "") || "";
            }).filter(cnpj => cnpj !== "");

            setAvailableCNPJs(cnpjs);
        } catch (e) {
            alert("Erro ao buscar CNPJs: " + e.message);
        }
    }

    async function fetchFornecedoresFiltered(family, estado) {
        try {
            // FIXED: Changed 'family' to 'familia' to match your API
            const url = `https://localhost:7149/api/Fornecedor/get-fornecedores-by-family-estado?familia=${encodeURIComponent(family)}&estado=${encodeURIComponent(estado)}`;
            console.log("URL being called:", url); // Debug log

            const res = await fetch(url);
            const data = await res.json();

            if (!data.status) {
                alert(data.message || "Erro ao buscar fornecedores filtrados");
                return;
            }

            // For filtered results, data.date is an array of objects
            if (Array.isArray(data.date)) {
                const parsed = data.date.map((fornecedor) => ({
                    numero: fornecedor.id?.toString() || "",
                    nome: fornecedor.nameFornecedor || "",
                    cnpj: fornecedor.cnpj || "",
                    telefone: fornecedor.telefone || "",
                    localizacao: `${fornecedor.cidade || ""} - ${fornecedor.estado || ""}`.replace(" - ", " - ").trim(),
                    familia: fornecedor.family || "",
                    comentario: fornecedor.comment || "",
                    avaliacao: "★".repeat(fornecedor.star || 0) + "☆".repeat(5 - (fornecedor.star || 0)),
                }));

                setFornecedores(parsed);
                setPagina(0);
                showSuccessMessage(`Encontrados ${parsed.length} fornecedor(es) com os filtros aplicados`);
            } else {
                setFornecedores([]);
                showSuccessMessage("Nenhum fornecedor encontrado com os filtros aplicados");
            }
        } catch (e) {
            alert("Erro ao buscar fornecedores filtrados: " + e.message);
        }
    }

    function showSuccessMessage(message) {
        // Create a temporary balloon message
        const balloon = document.createElement('div');
        balloon.className = 'fixed top-20 right-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
        balloon.textContent = message;
        document.body.appendChild(balloon);

        // Animate in
        setTimeout(() => {
            balloon.classList.remove('translate-x-full');
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            balloon.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(balloon);
            }, 300);
        }, 3000);
    }

    function resetAllStates() {
        setFornecedores([]);
        setPagina(0);
        setShowFilterModal(false);
        setSelectedState("");
        setSelectedFamily("");
        setShowCadastroModal(false);
        setShowUpdateModal(false);
        setUpdateCNPJ("");
        setAvailableCNPJs([]);
        setSelectedCNPJForUpdate("");
        setFornecedorForm({
            nameFornecedor: "",
            cnpj: "",
            telefone: "",
            estado: "",
            cidade: "",
            family: "",
            comment: ""
        });
        setUpdateForm({
            nameFornecedor: "",
            telefone: "",
            estado: "",
            cidade: "",
            family: "",
            comment: "",
            star: ""
        });
    }

    function handleOptionClick(opt) {
        // Reset all states first
        resetAllStates();

        if (opt.id === "buscar") {
            fetchFornecedores();
        } else if (opt.id === "filtrar") {
            setShowFilterModal(true);
        } else if (opt.id === "cadastrar") {
            setShowCadastroModal(true);
        } else if (opt.id === "atualizar") {
            fetchAllCNPJs();
            setShowUpdateModal(true);
        } else if (opt.id === "exportar") {
            handleExportToExcel();
        }
    }

    function handleFilterSubmit(e) {
        e.preventDefault();
        if (!selectedState || !selectedFamily) {
            alert("Por favor, selecione tanto o estado quanto a família");
            return;
        }

        fetchFornecedoresFiltered(selectedFamily, selectedState);
        setShowFilterModal(false);
        setSelectedState("");
        setSelectedFamily("");
    }

    function closeModal() {
        setShowFilterModal(false);
        setSelectedState("");
        setSelectedFamily("");
    }

    function closeCadastroModal() {
        setShowCadastroModal(false);
        setFornecedorForm({
            nameFornecedor: "",
            cnpj: "",
            telefone: "",
            estado: "",
            cidade: "",
            family: "",
            comment: ""
        });
    }

    function closeUpdateModal() {
        setShowUpdateModal(false);
        setUpdateCNPJ("");
        setAvailableCNPJs([]);
        setSelectedCNPJForUpdate("");
        setUpdateForm({
            nameFornecedor: "",
            telefone: "",
            estado: "",
            cidade: "",
            family: "",
            comment: "",
            star: ""
        });
    }

    function handleFormChange(field, value) {
        setFornecedorForm(prev => ({
            ...prev,
            [field]: value
        }));
    }

    function handleUpdateFormChange(field, value) {
        setUpdateForm(prev => ({
            ...prev,
            [field]: value
        }));
    }

    async function handleCadastroSubmit(e) {
        e.preventDefault();

        // Validate required fields
        if (!fornecedorForm.nameFornecedor || !fornecedorForm.cnpj || !fornecedorForm.estado || !fornecedorForm.cidade || !fornecedorForm.family) {
            alert("Por favor, preencha todos os campos obrigatórios (Nome, CNPJ, Estado, Cidade e Família)");
            return;
        }

        try {
            const response = await fetch("https://localhost:7149/api/Fornecedor/create-fornecedor", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nameFornecedor: fornecedorForm.nameFornecedor,
                    CNPJ: fornecedorForm.cnpj,
                    telefone: fornecedorForm.telefone,
                    estado: fornecedorForm.estado,
                    cidade: fornecedorForm.cidade,
                    family: fornecedorForm.family,
                    comment: fornecedorForm.comment
                })
            });

            const data = await response.json();

            if (data.status) {
                showSuccessMessage(data.message);
                closeCadastroModal();
            } else {
                alert(data.message || "Erro ao cadastrar fornecedor");
            }
        } catch (error) {
            alert("Erro ao cadastrar fornecedor: " + error.message);
        }
    }

    async function handleUpdateSubmit(e) {
        e.preventDefault();

        if (!selectedCNPJForUpdate || selectedCNPJForUpdate.trim() === "") {
            alert("Por favor, digite um CNPJ para atualizar");
            return;
        }

        // Check if at least one field is filled
        const hasChanges = Object.values(updateForm).some(value => value && value.trim() !== "");
        if (!hasChanges) {
            alert("Por favor, preencha pelo menos um campo para atualizar");
            return;
        }

        try {
            // Build the request body with only non-empty fields
            const requestBody = {};

            if (updateForm.nameFornecedor && updateForm.nameFornecedor.trim() !== "") {
                requestBody.nameFornecedor = updateForm.nameFornecedor.trim();
            }
            if (updateForm.telefone && updateForm.telefone.trim() !== "") {
                requestBody.telefone = updateForm.telefone.trim();
            }
            if (updateForm.estado && updateForm.estado.trim() !== "") {
                requestBody.estado = updateForm.estado.trim();
            }
            if (updateForm.cidade && updateForm.cidade.trim() !== "") {
                requestBody.cidade = updateForm.cidade.trim();
            }
            if (updateForm.family && updateForm.family.trim() !== "") {
                requestBody.family = updateForm.family.trim();
            }
            if (updateForm.comment && updateForm.comment.trim() !== "") {
                requestBody.comment = updateForm.comment.trim();
            }
            if (updateForm.star && updateForm.star.toString().trim() !== "") {
                requestBody.star = parseInt(updateForm.star);
            }

            console.log("Sending request:", {
                url: `https://localhost:7149/api/Fornecedor/update-fornecedor?CNPJ=${encodeURIComponent(selectedCNPJForUpdate)}`,
                body: requestBody
            });

            const response = await fetch(`https://localhost:7149/api/Fornecedor/update-fornecedor?CNPJ=${encodeURIComponent(selectedCNPJForUpdate)}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();
            console.log("API Response:", data);

            if (data.status) {
                showSuccessMessage(data.message);
                closeUpdateModal();
            } else {
                alert(data.message || "Erro ao atualizar fornecedor");
            }
        } catch (error) {
            console.error("Update error:", error);
            alert("Erro ao atualizar fornecedor: " + error.message);
        }
    }

    async function handleExportToExcel() {
        try {
            showSuccessMessage("Iniciando exportação para Excel...");

            const response = await fetch("https://localhost:7149/api/Fornecedor/export-excel", {
                method: "GET",
                headers: {
                    "Accept": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.message || "Erro ao exportar fornecedores");
                return;
            }

            // Get the filename from response headers or create a default one
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = `Fornecedores_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`;

            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                if (filenameMatch && filenameMatch[1]) {
                    filename = filenameMatch[1].replace(/['"]/g, '');
                }
            }

            // Convert response to blob
            const blob = await response.blob();

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;

            // Trigger download
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            showSuccessMessage("✅ Arquivo Excel exportado com sucesso!");

        } catch (error) {
            console.error("Export error:", error);
            alert("Erro ao exportar para Excel: " + error.message);
        }
    }

    // Paginação
    const totalPaginas = Math.ceil(fornecedores.length / fornecedoresPorPagina);
    const fornecedoresMostrados = fornecedores.slice(
        pagina * fornecedoresPorPagina,
        (pagina + 1) * fornecedoresPorPagina
    );

    return (
        <div className="min-h-screen relative font-sans">
            {/* Fundo com imagem e overlay */}
            <div className="fixed inset-0 -z-10 overflow-hidden">
                <img
                    src="/Suprimentos.png"
                    alt="Fundo"
                    className="w-full h-full object-cover"
                />
            </div>
            <div className="fixed inset-0 -z-9 bg-black/30"></div>

            {/* Topbar */}
            <header className="w-full bg-black text-white px-6 py-4 text-lg font-bold fixed top-0 left-0 z-30">
                SUPRIMENTOS - IBS
            </header>

            <div className="pt-16 flex">
                {/* Sidebar */}
                <aside className="w-64 bg-black text-white min-h-[calc(100vh-64px)] pt-6 px-4 fixed top-16 left-0 z-30 shadow-lg">
                    <nav>
                        <button
                            onClick={() => setFornecedoresOpen((s) => !s)}
                            className="w-full flex items-center justify-between px-3 py-2 rounded hover:bg-green-800 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                >
                                    <path
                                        d="M3 12h18"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M3 6h18"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M3 18h18"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                <span className="font-semibold">Fornecedores</span>
                            </div>

                            <span
                                className={`transform transition-transform duration-200 ${fornecedoresOpen ? "rotate-90" : "rotate-0"
                                    }`}
                                aria-hidden
                            >
                                <svg
                                    className="w-4 h-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                >
                                    <path
                                        d="M9 18l6-6-6-6"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>
                        </button>

                        {/* submenu */}
                        <div
                            className={`mt-3 space-y-1 overflow-hidden transition-[max-height] duration-200 ${fornecedoresOpen ? "max-h-80" : "max-h-0"
                                }`}
                        >
                            {menuOptions.map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => handleOptionClick(opt)}
                                    className="w-full text-left px-4 py-2 text-sm rounded hover:bg-green-800/70 transition-colors"
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </nav>
                </aside>

                {/* Main content area */}
                <main className="flex-1 ml-64 min-h-[calc(100vh-64px)] p-6">
                    {fornecedores.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
                                {fornecedoresMostrados.map((f, i) => (
                                    <div
                                        key={i}
                                        className="bg-blue-600 text-white rounded-lg shadow-lg p-4 min-h-[150px] flex flex-col justify-between"
                                    >
                                        <h3 className="font-bold text-lg mb-2">{f.nome}</h3>
                                        <p>
                                            <strong>CNPJ:</strong> {f.cnpj}
                                        </p>
                                        <p>
                                            <strong>Telefone:</strong> {f.telefone}
                                        </p>
                                        <p>
                                            <strong>Localização:</strong> {f.localizacao}
                                        </p>
                                        <p>
                                            <strong>Família:</strong> {f.familia}
                                        </p>
                                        <p className="italic text-sm mt-2">"{f.comentario}"</p>
                                        <p className="mt-2">{f.avaliacao}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Paginação */}
                            {totalPaginas > 1 && (
                                <div className="flex justify-center gap-4 mt-6">
                                    <button
                                        onClick={() => setPagina((p) => Math.max(0, p - 1))}
                                        disabled={pagina === 0}
                                        className={`px-4 py-2 rounded bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50`}
                                    >
                                        Voltar
                                    </button>
                                    <span className="text-white self-center">
                                        Página {pagina + 1} de {totalPaginas}
                                    </span>
                                    <button
                                        onClick={() => setPagina((p) => Math.min(totalPaginas - 1, p + 1))}
                                        disabled={pagina === totalPaginas - 1}
                                        className={`px-4 py-2 rounded bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50`}
                                    >
                                        Próximo
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-white"></p>
                    )}
                </main>
            </div>

            {/* Filter Modal - Form only in center, no backdrop */}
            {showFilterModal && (
                <div className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none">
                    <div className="bg-white rounded-lg shadow-2xl p-8 w-96 max-w-md mx-4 transform transition-all pointer-events-auto border-2 border-blue-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 2v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z"></path>
                                </svg>
                                Filtrar Fornecedores
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600 text-3xl font-light transition-colors"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleFilterSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    🗺️ Estado:
                                </label>
                                <select
                                    value={selectedState}
                                    onChange={(e) => setSelectedState(e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900"
                                    style={{
                                        color: '#1f2937'
                                    }}
                                    required
                                >
                                    <option value="" className="text-gray-500">Selecione um estado...</option>
                                    {brazilStates.map((state) => (
                                        <option key={state} value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    🏷️ Família:
                                </label>
                                <select
                                    value={selectedFamily}
                                    onChange={(e) => setSelectedFamily(e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900"
                                    style={{
                                        color: '#1f2937'
                                    }}
                                    required
                                >
                                    <option value="" className="text-gray-500">Selecione uma família...</option>
                                    {familyOptions.map((family) => (
                                        <option key={family} value={family} className="text-gray-900 bg-white">
                                            {family}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 hover:border-gray-400 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all shadow-lg"
                                >
                                    🔍 Filtrar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Cadastro Modal */}
            {showCadastroModal && (
                <div className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none">
                    <div className="bg-white rounded-lg shadow-2xl p-8 w-[500px] max-w-md mx-4 transform transition-all pointer-events-auto border-2 border-green-200 max-h-[80vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                </svg>
                                Cadastrar Fornecedor
                            </h2>
                            <button
                                onClick={closeCadastroModal}
                                className="text-gray-400 hover:text-gray-600 text-3xl font-light transition-colors"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCadastroSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏢 Nome do Fornecedor *
                                </label>
                                <input
                                    type="text"
                                    value={fornecedorForm.nameFornecedor}
                                    onChange={(e) => handleFormChange('nameFornecedor', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    placeholder="Digite o nome do fornecedor..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    📄 CNPJ *
                                </label>
                                <input
                                    type="text"
                                    value={fornecedorForm.cnpj}
                                    onChange={(e) => handleFormChange('cnpj', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    placeholder="00.000.000/0000-00"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    📞 Telefone
                                </label>
                                <input
                                    type="text"
                                    value={fornecedorForm.telefone}
                                    onChange={(e) => handleFormChange('telefone', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    placeholder="(11) 99999-9999"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🗺️ Estado *
                                </label>
                                <select
                                    value={fornecedorForm.estado}
                                    onChange={(e) => handleFormChange('estado', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    required
                                >
                                    <option value="">Selecione um estado...</option>
                                    {brazilStates.map((state) => (
                                        <option key={state} value={state} className="text-gray-900 bg-white">
                                            {state}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏙️ Cidade *
                                </label>
                                <input
                                    type="text"
                                    value={fornecedorForm.cidade}
                                    onChange={(e) => handleFormChange('cidade', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    placeholder="Digite a cidade..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏷️ Família *
                                </label>
                                <select
                                    value={fornecedorForm.family}
                                    onChange={(e) => handleFormChange('family', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    required
                                >
                                    <option value="">Selecione uma família...</option>
                                    {familyOptions.map((family) => (
                                        <option key={family} value={family} className="text-gray-900 bg-white">
                                            {family}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    💬 Comentário
                                </label>
                                <textarea
                                    value={fornecedorForm.comment}
                                    onChange={(e) => handleFormChange('comment', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white text-gray-900"
                                    placeholder="Digite um comentário (opcional)..."
                                    rows="3"
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={closeCadastroModal}
                                    className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 hover:border-gray-400 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transform hover:scale-105 transition-all shadow-lg"
                                >
                                    ✅ Cadastrar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Update Modal */}
            {showUpdateModal && (
                <div className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none">
                    <div className="bg-white rounded-lg shadow-2xl p-8 w-[500px] max-w-md mx-4 transform transition-all pointer-events-auto border-2 border-orange-200 max-h-[80vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                </svg>
                                Atualizar Fornecedor
                            </h2>
                            <button
                                onClick={closeUpdateModal}
                                className="text-gray-400 hover:text-gray-600 text-3xl font-light transition-colors"
                            >
                                ×
                            </button>
                        </div>

                        {/* CNPJ Search */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                🔍 Digite o CNPJ para atualizar:
                            </label>
                            <input
                                type="text"
                                value={selectedCNPJForUpdate}
                                onChange={(e) => setSelectedCNPJForUpdate(e.target.value)}
                                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                placeholder="Digite o CNPJ completo (ex: 00.000.000/0000-00)..."
                                required
                            />
                            {availableCNPJs.length > 0 && selectedCNPJForUpdate && (
                                <div className="mt-2 max-h-40 overflow-y-auto bg-gray-800 border border-gray-600 rounded-lg">
                                    {availableCNPJs
                                        .filter(cnpj => cnpj.toLowerCase().includes(selectedCNPJForUpdate.toLowerCase()))
                                        .slice(0, 5)
                                        .map((cnpj, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => setSelectedCNPJForUpdate(cnpj)}
                                                className="w-full text-left px-3 py-2 hover:bg-gray-700 transition-colors border-b border-gray-600 last:border-b-0"
                                            >
                                                <span className="text-sm text-white font-medium">{cnpj}</span>
                                            </button>
                                        ))
                                    }
                                </div>
                            )}
                        </div>

                        {/* Update Form */}
                        <form onSubmit={handleUpdateSubmit} className="space-y-4">
                            <div className="text-sm text-gray-600 mb-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
                                💡 <strong>Dica:</strong> Preencha apenas os campos que deseja atualizar. Campos em branco não serão alterados.
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏢 Nome do Fornecedor
                                </label>
                                <input
                                    type="text"
                                    value={updateForm.nameFornecedor}
                                    onChange={(e) => handleUpdateFormChange('nameFornecedor', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                    placeholder="Novo nome do fornecedor..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    📞 Telefone
                                </label>
                                <input
                                    type="text"
                                    value={updateForm.telefone}
                                    onChange={(e) => handleUpdateFormChange('telefone', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                    placeholder="Novo telefone..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🗺️ Estado
                                </label>
                                <select
                                    value={updateForm.estado}
                                    onChange={(e) => handleUpdateFormChange('estado', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                >
                                    <option value="">Manter estado atual...</option>
                                    {brazilStates.map((state) => (
                                        <option key={state} value={state} className="text-gray-900 bg-white">
                                            {state}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏙️ Cidade
                                </label>
                                <input
                                    type="text"
                                    value={updateForm.cidade}
                                    onChange={(e) => handleUpdateFormChange('cidade', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                    placeholder="Nova cidade..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    🏷️ Família
                                </label>
                                <select
                                    value={updateForm.family}
                                    onChange={(e) => handleUpdateFormChange('family', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                >
                                    <option value="">Manter família atual...</option>
                                    {familyOptions.map((family) => (
                                        <option key={family} value={family} className="text-gray-900 bg-white">
                                            {family}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    💬 Comentário
                                </label>
                                <textarea
                                    value={updateForm.comment}
                                    onChange={(e) => handleUpdateFormChange('comment', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                    placeholder="Novo comentário..."
                                    rows="3"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ⭐ Avaliação (Estrelas)
                                </label>
                                <select
                                    value={updateForm.star}
                                    onChange={(e) => handleUpdateFormChange('star', e.target.value)}
                                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors bg-white text-gray-900"
                                >
                                    <option value="">Manter avaliação atual...</option>
                                    <option value="0">0 ⭐ (Sem avaliação)</option>
                                    <option value="1">1 ⭐</option>
                                    <option value="2">2 ⭐⭐</option>
                                    <option value="3">3 ⭐⭐⭐</option>
                                    <option value="4">4 ⭐⭐⭐⭐</option>
                                    <option value="5">5 ⭐⭐⭐⭐⭐</option>
                                </select>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={closeUpdateModal}
                                    className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 hover:border-gray-400 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transform hover:scale-105 transition-all shadow-lg"
                                >
                                    🔄 Atualizar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}