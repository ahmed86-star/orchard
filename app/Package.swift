// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "Orchard",
    platforms: [
        .macOS("15.0")
    ],
    products: [
        .executable(
            name: "Orchard",
            targets: ["Orchard"]
        )
    ],
    dependencies: [
        .package(url: "https://github.com/migueldeicaza/SwiftTerm.git", exact: "1.11.2")
    ],
    targets: [
        .executableTarget(
            name: "Orchard",
            dependencies: [.product(name: "SwiftTerm", package: "SwiftTerm")],
            resources: [.process("Resources")]
        )
    ]
)
