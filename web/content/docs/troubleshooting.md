# Troubleshooting

## Another Mac doesn't show up

- Check that both Macs are on the same network and Orchard is open on each.
- Allow Orchard under **System Settings > Privacy & Security > Local Network**.
- If you rebuilt the app, remove old Orchard entries from that list and open it again.
- Still missing? Add it with a 6-digit code.

## Port 47300 is taken

Choose another port from Orchard's menu bar menu. Every Mac in a cluster uses the same port.

## The model doesn't fit

Pick a smaller version in **Models > Downloads**, close other apps, or add another Mac. If SSD streaming is offered for the model, it needs less memory but answers more slowly.

## Thunderbolt isn't used

RDMA needs Thunderbolt 5 on both Macs and macOS 26.2 or later. Without it, Orchard uses your regular network.

## A client gets "401"

The Mac is in a cluster and the request came from another device. Copy the API key from the Cluster panel and send it as a bearer token.

## Something else

[Open an issue](https://github.com/ahmed86-star/orchard/issues) with your Macs, macOS version, the model, and the lines from the Logs screen.
