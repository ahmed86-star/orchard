import SwiftUI

@main
struct OrchardMobileApp: App {
    @StateObject private var cluster = Cluster()

    var body: some Scene {
        WindowGroup {
            TabView {
                MachinesView().tabItem { Label("Macs", systemImage: "desktopcomputer") }
                ChatView().tabItem { Label("Chat", systemImage: "bubble.left") }
                ConnectionView().tabItem { Label("Connection", systemImage: "network") }
            }
            .environmentObject(cluster)
        }
    }
}

struct MachinesView: View {
    @EnvironmentObject private var cluster: Cluster

    var body: some View {
        NavigationStack {
            List {
                if let problem = cluster.problem { Text(problem).foregroundStyle(.red) }
                ForEach(cluster.macs) { mac in
                    VStack(alignment: .leading) {
                        Text(mac.name).font(.headline)
                        Text(mac.offline ? "Offline" : (mac.model ?? "No model loaded")).foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("Macs")
            .refreshable { await cluster.refresh() }
            .task { await cluster.refresh() }
        }
    }
}

struct ChatView: View {
    @EnvironmentObject private var cluster: Cluster
    @State private var draft = ""
    @State private var sending = false

    var body: some View {
        NavigationStack {
            VStack {
                List(cluster.messages) { message in
                    VStack(alignment: .leading) {
                        Text(message.role == "user" ? "You" : "Orchard").font(.caption).foregroundStyle(.secondary)
                        Text(message.content).textSelection(.enabled)
                    }
                }
                if let problem = cluster.problem { Text(problem).foregroundStyle(.red).padding(.horizontal) }
                HStack {
                    TextField("Message", text: $draft, axis: .vertical).textFieldStyle(.roundedBorder)
                    Button("Send") {
                        let text = draft
                        draft = ""
                        sending = true
                        Task { await cluster.send(text); sending = false }
                    }
                    .disabled(sending || draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
                .padding()
            }
            .navigationTitle("Chat")
        }
    }
}

struct ConnectionView: View {
    @EnvironmentObject private var cluster: Cluster

    var body: some View {
        NavigationStack {
            Form {
                TextField("Address", text: $cluster.address)
                    .textInputAutocapitalization(.never).autocorrectionDisabled().keyboardType(.URL)
                SecureField("Cluster API key", text: $cluster.key)
                Button("Connect") { Task { await cluster.connect() } }
                if let problem = cluster.problem { Text(problem).foregroundStyle(.red) }
            }
            .navigationTitle("Connection")
        }
    }
}
