import XCTest

final class Tour: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "io.dayweave.app")
    let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = false
        app.activate()
    }

    func shot(_ name: String) {
        let dir = ProcessInfo.processInfo.environment["SHOTS"]!
        let url = URL(fileURLWithPath: dir).appendingPathComponent(name + ".png")
        try! XCUIScreen.main.screenshot().pngRepresentation.write(to: url)
    }

    func element(_ text: String) -> XCUIElement {
        let match = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
        if !match.waitForExistence(timeout: 30) {
            shot("failure")
            print(app.webViews.firstMatch.debugDescription)
            XCTFail("not on screen: " + text)
        }
        return match
    }

    func at(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
    }

    func drag(_ from: XCUICoordinate, _ to: XCUICoordinate, hold: TimeInterval = 0.05) {
        from.press(forDuration: hold, thenDragTo: to, withVelocity: .slow, thenHoldForDuration: 0.3)
        sleep(2)
    }

    func testMapSheetAndDrag() {
        element("skip sign-in").tap()
        let trip = app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "Dazaifu, Kagoshima")).firstMatch
        XCTAssertTrue(trip.waitForExistence(timeout: 30), "no trip card")
        shot("01-trips")
        trip.tap()
        let tab = element("Destinations")
        sleep(15)
        shot("02-trip-map")

        let size = app.frame.size
        drag(at(size.width / 2, tab.frame.minY - 18), at(size.width / 2, 90))
        shot("03-sheet-full")

        let first = element("Fukuoka Art Museum").frame
        let second = element("Shin Shin").frame
        drag(at(24, first.midY), at(24, second.midY + 30), hold: 0.3)
        shot("04-after-drag")

        let raised = element("Destinations").frame
        drag(at(size.width / 2, raised.minY - 18), at(size.width / 2, size.height * 0.55))
        sleep(3)
        shot("05-sheet-half")

        drag(at(size.width * 0.3, size.height * 0.25), at(size.width * 0.7, size.height * 0.35))
        app.webViews.firstMatch.pinch(withScale: 0.5, velocity: -1)
        sleep(3)
        shot("06-map-moved")
    }

    func testGoogleSignIn() {
        let button = element("Continue with Google")
        shot("07-sign-in")
        button.tap()
        let proceed = springboard.buttons["Continue"]
        XCTAssertTrue(proceed.waitForExistence(timeout: 20), "no system sign-in prompt")
        shot("08-google-prompt")
        proceed.tap()
        sleep(12)
        shot("09-google-page")
    }
}
