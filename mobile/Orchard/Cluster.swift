import Foundation
import Security

struct Mac: Decodable, Identifiable {
    let name: String
    let nodeId: String?
    let host: String
    let port: Int
    let model: String?
    let offline: Bool
    var id: String { nodeId ?? "\(host):\(port)" }
}

struct Message: Identifiable {
    let id = UUID()
    let role: String
    let content: String
}

enum ClusterError: LocalizedError {
    case address, status(Int), noModel

    var errorDescription: String? {
        switch self {
        case .address: return "Enter an address like http://orchard.local:47300."
        case .status(401): return "Check the cluster API key and try again."
        case .status(let code): return "Your Mac answered with error \(code)."
        case .noModel: return "No model is loaded. Launch one on your Mac first."
        }
    }
}

@MainActor
final class Cluster: ObservableObject {
    @Published var address = UserDefaults.standard.string(forKey: "address") ?? "http://orchard.local:47300"
    @Published var key = KeyStore.read()
    @Published var macs: [Mac] = []
    @Published var messages: [Message] = []
    @Published var problem: String?

    func connect() async {
        UserDefaults.standard.set(address, forKey: "address")
        KeyStore.write(key)
        await refresh()
    }

    func refresh() async {
        struct Peers: Decodable { let peers: [Mac] }
        await attempt { self.macs = try JSONDecoder().decode(Peers.self, from: try await self.call("peers")).peers }
    }

    func send(_ text: String) async {
        struct Models: Decodable { struct Entry: Decodable { let id: String }; let data: [Entry] }
        struct Reply: Decodable {
            struct Choice: Decodable { struct Body: Decodable { let content: String? }; let message: Body }
            let choices: [Choice]
        }
        messages.append(Message(role: "user", content: text))
        await attempt {
            let models = try JSONDecoder().decode(Models.self, from: try await self.call("v1/models"))
            guard let model = models.data.first?.id else { throw ClusterError.noModel }
            let turns = self.messages.map { ["role": $0.role, "content": $0.content] }
            let body = try JSONSerialization.data(withJSONObject: ["model": model, "messages": turns])
            let reply = try JSONDecoder().decode(Reply.self, from: try await self.call("v1/chat/completions", body: body))
            self.messages.append(Message(role: "assistant", content: reply.choices.first?.message.content ?? ""))
        }
    }

    private func attempt(_ work: () async throws -> Void) async {
        do { try await work(); problem = nil } catch { problem = error.localizedDescription }
    }

    private func call(_ path: String, body: Data? = nil) async throws -> Data {
        guard let base = URL(string: address), base.host != nil else { throw ClusterError.address }
        var request = URLRequest(url: base.appending(path: path), timeoutInterval: body == nil ? 15 : 600)
        if !key.isEmpty { request.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization") }
        if let body {
            request.httpMethod = "POST"
            request.httpBody = body
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else { throw ClusterError.status(status) }
        return data
    }
}

enum KeyStore {
    private static let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "io.github.ahmed86-star.orchard.mobile",
        kSecAttrAccount as String: "cluster-api-key",
    ]

    static func read() -> String {
        var found: CFTypeRef?
        let ask = query.merging([kSecReturnData as String: true]) { $1 }
        guard SecItemCopyMatching(ask as CFDictionary, &found) == errSecSuccess, let data = found as? Data else { return "" }
        return String(decoding: data, as: UTF8.self)
    }

    static func write(_ key: String) {
        SecItemDelete(query as CFDictionary)
        guard !key.isEmpty else { return }
        SecItemAdd(query.merging([kSecValueData as String: Data(key.utf8)]) { $1 } as CFDictionary, nil)
    }
}
